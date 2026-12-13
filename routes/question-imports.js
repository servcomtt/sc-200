'use strict';

/**
 * Question Import routes: upload, results callback, items, approve, publish.
 */

const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { Router } = require('express');
const { adminRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson, jsonCol } = require('../utils/helpers');
const config = require('../utils/config');
const { securityLog, secretsEqual } = require('../middleware/security');
const { validate } = require('../utils/validation');
const { CreateImportJobBody, ImportResultsBody } = require('../utils/validation');

const router = Router();

// Multer storage for question-import file uploads
const qimportStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(config.QIMPORT_DIR, { recursive: true });
    cb(null, config.QIMPORT_DIR);
  },
  filename: (_req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    cb(null, uuid() + ext);
  },
});
const qimportUpload = multer({
  storage: qimportStorage,
  limits: { fileSize: 50 * 1024 * 1024 },  // 50 MB
  fileFilter: (_req, file, cb) => {
    const ok = /\.(pdf|docx|doc|png|jpg|jpeg|tiff|bmp)$/i.test(file.originalname);
    cb(ok ? null : new Error('Unsupported file type.'), ok);
  },
});

/**
 * POST /api/admin/question-imports
 * Create a new import job and forward the uploaded file to the importer service.
 */
router.post(
  '/',
  adminRequired,
  qimportUpload.single('file'),
  validate(CreateImportJobBody),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const { course_id, module_id, parsing_mode } = req.body;

    // Detect source_type from mime
    const mime = req.file.mimetype;
    let source_type = 'mixed';
    if (mime === 'application/pdf') source_type = 'pdf';
    else if (mime.includes('word') || mime.includes('docx')) source_type = 'docx';
    else if (mime.startsWith('image/')) source_type = 'image';

    const jobId = uuid();
    const ts    = now();

    await req.db.run(
      `INSERT INTO question_import_jobs
         (id, instructor_user_id, course_id, module_id, source_filename, source_type,
          status, parsing_mode, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [jobId, req.user.sub, course_id, module_id || null,
       req.file.originalname, source_type, parsing_mode || 'auto', ts]
    );

    // Forward to importer microservice asynchronously
    const importerAvailable = !!process.env.IMPORTER_URL && !!config.LMS_API_KEY;
    if (process.env.IMPORTER_URL && !config.LMS_API_KEY) {
      securityLog('QUESTION_IMPORT_DISABLED', {
        requestId: req.requestId,
        reason: 'LMS_API_KEY is not configured.',
        path: req.path,
      });
    }
    if (importerAvailable) {
      const form = new FormData();
      form.append('file', await fs.openAsBlob(req.file.path, { type: mime }), req.file.originalname);
      form.append('job_id', jobId);
      form.append('parsing_mode', parsing_mode || 'auto');

      const fetchFn = globalThis.fetch || require('node-fetch');
      fetchFn(`${config.IMPORTER_URL}/parse`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.LMS_API_KEY}`,
        },
        body: form,
      }).catch(err => console.error('[QImport] Failed to reach importer service:', err.message));
    }

    const job = await req.db.get('SELECT * FROM question_import_jobs WHERE id = ?', [jobId]);
    res.status(201).json({ job, importer_queued: importerAvailable });
  })
);

/** GET /api/admin/question-imports/:id — Get job status + counters */
router.get('/:id', adminRequired, asyncHandler(async (req, res) => {
  const job = await req.db.get('SELECT * FROM question_import_jobs WHERE id = ?', [req.params.id]);
  if (!job) return res.status(404).json({ error: 'Import job not found.' });
  if (job.error_log) job.error_log = parseJson(job.error_log, []);
  res.json({ job });
}));

/**
 * POST /api/admin/question-imports/:id/results  (called by importer microservice)
 * Protected by LMS_API_KEY (Bearer token) instead of user JWT.
 */
router.post('/:id/results', asyncHandler(async (req, res) => {
  if (!config.LMS_API_KEY) {
    securityLog('QUESTION_IMPORT_CALLBACK_REJECTED', {
      requestId: req.requestId,
      reason: 'LMS_API_KEY is not configured.',
      path: req.path,
      ip: req.ip,
    });
    return res.status(503).json({ error: 'Question importer integration is not configured.' });
  }

  const incoming = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!secretsEqual(incoming, config.LMS_API_KEY)) {
    securityLog('QUESTION_IMPORT_CALLBACK_REJECTED', {
      requestId: req.requestId,
      reason: 'Invalid service API key.',
      path: req.path,
      ip: req.ip,
    });
    return res.status(401).json({ error: 'Invalid service API key.' });
  }

  const { id } = req.params;
  const { status, items = [], image_assets = [], error_message, ocr_used, total_detected } = req.body;

  const job = await req.db.get('SELECT id FROM question_import_jobs WHERE id = ?', [id]);
  if (!job) return res.status(404).json({ error: 'Import job not found.' });

  const ts = now();

  // Persist image assets first so items can reference them
  for (let i = 0; i < image_assets.length; i++) {
    const a   = image_assets[i];
    const aid = uuid();
    await req.db.run(
      `INSERT INTO question_assets
         (id, import_job_id, storage_path, original_filename, mime_type, width, height, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [aid, id, a.storage_path, a.original_filename || null,
       a.mime_type || 'image/png', a.width || null, a.height || null, ts]
    );
  }

  // Persist question items
  for (let i = 0; i < items.length; i++) {
    const q = items[i];
    await req.db.run(
      `INSERT INTO question_import_items
         (id, import_job_id, detected_question_number, question_text,
          option_json, correct_answer_json, explanation_text,
          question_type, confidence_score, raw_ocr_text,
          review_status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [uuid(), id,
       q.detected_question_number || (i + 1),
       q.question_text,
       typeof q.option_json === 'string'         ? q.option_json         : jsonCol(q.option_json, req.isPg),
       typeof q.correct_answer_json === 'string' ? q.correct_answer_json : jsonCol(q.correct_answer_json, req.isPg),
       q.explanation_text || null,
       q.question_type || 'single',
       q.confidence_score ?? 0,
       q.raw_ocr_text || null,
       ts]
    );
  }

  // Update job
  const errorLog = error_message ? JSON.stringify([error_message]) : null;
  await req.db.run(
    `UPDATE question_import_jobs
     SET status = ?, total_detected = ?, ocr_used = ?,
         error_log = ?, completed_at = ?
     WHERE id = ?`,
    [status || 'review',
     total_detected ?? items.length,
     ocr_used ? 1 : 0,
     errorLog,
     status === 'failed' || status === 'review' ? ts : null,
     id]
  );

  res.json({ ok: true, items_stored: items.length, assets_stored: image_assets.length });
}));

/** GET /api/admin/question-imports/:id/items — List extracted question items */
router.get('/:id/items', adminRequired, asyncHandler(async (req, res) => {
  const { review_status } = req.query;
  const params = [req.params.id];
  let sql = `SELECT * FROM question_import_items WHERE import_job_id = ?`;
  if (review_status) { sql += ' AND review_status = ?'; params.push(review_status); }
  sql += ' ORDER BY detected_question_number ASC';

  const items = await req.db.all(sql, params);
  items.forEach(item => {
    item.option_json         = parseJson(item.option_json, []);
    item.correct_answer_json = parseJson(item.correct_answer_json, []);
  });
  res.json({ items });
}));

/** PATCH /api/admin/question-imports/:id/items/:itemId — Edit a question item */
router.patch('/:id/items/:itemId', adminRequired, asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const allowed = ['question_text','option_json','correct_answer_json','explanation_text',
                   'question_type','difficulty','domain','reviewer_note','review_status'];
  const updates = [];
  const vals    = [];

  for (const key of allowed) {
    if (key in req.body) {
      updates.push(`${key} = ?`);
      vals.push(['option_json','correct_answer_json'].includes(key)
        ? (typeof req.body[key] === 'string' ? req.body[key] : jsonCol(req.body[key], req.isPg))
        : req.body[key]);
    }
  }
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update.' });

  vals.push(itemId);
  await req.db.run(`UPDATE question_import_items SET ${updates.join(', ')} WHERE id = ?`, vals);

  const item = await req.db.get('SELECT * FROM question_import_items WHERE id = ?', [itemId]);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  item.option_json         = parseJson(item.option_json, []);
  item.correct_answer_json = parseJson(item.correct_answer_json, []);
  res.json({ item });
}));

/** POST /api/admin/question-imports/:id/items/:itemId/approve — Approve a single item */
router.post('/:id/items/:itemId/approve', adminRequired, asyncHandler(async (req, res) => {
  await req.db.run(
    `UPDATE question_import_items SET review_status = 'approved' WHERE id = ? AND import_job_id = ?`,
    [req.params.itemId, req.params.id]
  );
  const cnt = await req.db.get(
    `SELECT COUNT(*) AS n FROM question_import_items
     WHERE import_job_id = ? AND review_status = 'approved'`, [req.params.id]
  );
  await req.db.run(
    `UPDATE question_import_jobs SET total_approved = ? WHERE id = ?`,
    [cnt ? Number(cnt.n || cnt.count) : 0, req.params.id]
  );
  res.json({ ok: true });
}));

/** POST /api/admin/question-imports/:id/publish — Publish approved items to question_bank */
router.post('/:id/publish', adminRequired, asyncHandler(async (req, res) => {
  const job = await req.db.get('SELECT * FROM question_import_jobs WHERE id = ?', [req.params.id]);
  if (!job) return res.status(404).json({ error: 'Import job not found.' });

  const items = await req.db.all(
    `SELECT * FROM question_import_items WHERE import_job_id = ? AND review_status = 'approved'`,
    [req.params.id]
  );

  let published = 0;
  const ts = now();

  for (const item of items) {
    const alreadyPublished = await req.db.get(
      `SELECT id FROM question_bank WHERE source_import_item_id = ?`, [item.id]
    );
    if (alreadyPublished) { published++; continue; }

    const qid = uuid();
    await req.db.run(
      `INSERT INTO question_bank
         (id, course_id, module_id, domain, question_text, option_json, answer_json,
          explanation_text, difficulty, question_type, status, version,
          source_import_item_id, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, ?, ?, ?, ?)`,
      [qid,
       job.course_id,
       job.module_id || null,
       item.domain   || null,
       item.question_text,
       item.option_json,
       item.correct_answer_json,
       item.explanation_text || null,
       item.difficulty || 'medium',
       item.question_type || 'single',
       item.id,
       req.user.sub,
       ts, ts]
    );

    await req.db.run(
      `INSERT INTO question_revisions
         (question_id, changed_by, change_type, new_data_json, changed_at)
       VALUES (?, ?, 'import', ?, ?)`,
      [qid, req.user.sub,
       jsonCol({ source_item_id: item.id, job_id: job.id }, req.isPg),
       ts]
    );

    await req.db.run(
      `UPDATE question_import_items
       SET reviewer_note = COALESCE(reviewer_note || ' ', '') || '[published:' || ? || ']'
       WHERE id = ?`,
      [qid, item.id]
    );

    published++;
  }

  await req.db.run(
    `UPDATE question_import_jobs
     SET status = 'published', total_published = ?, completed_at = ?
     WHERE id = ?`,
    [published, ts, req.params.id]
  );

  res.json({ ok: true, published });
}));

module.exports = router;
