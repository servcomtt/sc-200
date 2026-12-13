'use strict';

/**
 * Question Bank CRUD routes: list, create, edit, archive, revisions, export.
 */

const { Router } = require('express');
const { adminRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson, jsonCol } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const QuestionTypes = require('../utils/question-types');
const { QuestionBankQuery, CreateQuestionBody, EditQuestionBody } = require('../utils/validation');
const { cacheMiddleware } = require('../utils/cache');

const router = Router();

/** GET /api/admin/question-bank — List questions with optional filters */
// Cache for 2 minutes — question bank changes infrequently
router.get('/', adminRequired, validate(QuestionBankQuery, 'query'), cacheMiddleware(120), asyncHandler(async (req, res) => {
  const { course_id, module_id, domain, difficulty, status, q, limit = 50, offset = 0 } = req.query;

  let sql    = `SELECT qb.*, c.slug AS course_slug FROM question_bank qb JOIN courses c ON c.id = qb.course_id WHERE 1=1`;
  const params = [];

  if (course_id) { sql += ' AND qb.course_id = ?';  params.push(course_id); }
  if (module_id) { sql += ' AND qb.module_id = ?';  params.push(module_id); }
  if (domain)    { sql += ' AND qb.domain = ?';     params.push(domain); }
  if (difficulty){ sql += ' AND qb.difficulty = ?'; params.push(difficulty); }
  if (status)    { sql += ' AND qb.status = ?';     params.push(status); }
  if (q)         { sql += ` AND qb.question_text LIKE ?`; params.push(`%${q}%`); }

  // Build count query using the same WHERE clauses and params
  let countSql = `SELECT COUNT(*) AS n FROM question_bank qb JOIN courses c ON c.id = qb.course_id WHERE 1=1`;
  const countParams = [];
  if (course_id) { countSql += ' AND qb.course_id = ?';  countParams.push(course_id); }
  if (module_id) { countSql += ' AND qb.module_id = ?';  countParams.push(module_id); }
  if (domain)    { countSql += ' AND qb.domain = ?';     countParams.push(domain); }
  if (difficulty){ countSql += ' AND qb.difficulty = ?'; countParams.push(difficulty); }
  if (status)    { countSql += ' AND qb.status = ?';     countParams.push(status); }
  if (q)         { countSql += ' AND qb.question_text LIKE ?'; countParams.push(`%${q}%`); }

  const total = await req.db.get(countSql, countParams);

  sql += ' ORDER BY qb.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const questions = await req.db.all(sql, params);
  questions.forEach(qrow => {
    qrow.option_json = parseJson(qrow.option_json, []);
    qrow.answer_json = parseJson(qrow.answer_json, []);
  });

  res.json({ questions, total: total ? Number(total.n || total.count) : 0 });
}));

/** POST /api/admin/question-bank — Manually create a question */
router.post('/', adminRequired, validate(CreateQuestionBody), asyncHandler(async (req, res) => {
  const { course_id, module_id, domain, question_text, option_json,
          answer_json, explanation_text, difficulty, question_type } = req.body;

  if (!course_id || !question_text || !option_json || !answer_json) {
    return res.status(400).json({ error: 'course_id, question_text, option_json, answer_json required.' });
  }

  const qid = uuid();
  const ts  = now();

  await req.db.run(
    `INSERT INTO question_bank
       (id, course_id, module_id, domain, question_text, option_json, answer_json,
        explanation_text, difficulty, question_type, status, version,
        created_by, updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, ?, ?, ?, ?)`,
    [qid, course_id, module_id || null, domain || null, question_text,
     typeof option_json === 'string' ? option_json : jsonCol(option_json, req.isPg),
     typeof answer_json === 'string' ? answer_json : jsonCol(answer_json, req.isPg),
     explanation_text || null,
     difficulty || 'medium',
     question_type || 'single',
     req.user.sub, req.user.sub, ts, ts]
  );

  await req.db.run(
    `INSERT INTO question_revisions (question_id, changed_by, change_type, new_data_json, changed_at)
     VALUES (?, ?, 'create', ?, ?)`,
    [qid, req.user.sub, jsonCol({ question_text, difficulty, question_type }, req.isPg), ts]
  );

  const question = await req.db.get('SELECT * FROM question_bank WHERE id = ?', [qid]);
  question.option_json = parseJson(question.option_json, []);
  question.answer_json = parseJson(question.answer_json, []);
  res.status(201).json({ question });
}));

/** PATCH /api/admin/question-bank/:questionId — Edit an existing question */
router.patch('/:questionId', adminRequired, validate(EditQuestionBody), asyncHandler(async (req, res) => {
  const { questionId } = req.params;
  const existing = await req.db.get('SELECT * FROM question_bank WHERE id = ?', [questionId]);
  if (!existing) return res.status(404).json({ error: 'Question not found.' });

  // The merged result must still be a valid question of its (possibly new) type.
  if (['question_type', 'option_json', 'answer_json'].some(k => k in req.body)) {
    const problems = QuestionTypes.validate(
      req.body.question_type || existing.question_type,
      'option_json' in req.body ? req.body.option_json : existing.option_json,
      'answer_json' in req.body ? req.body.answer_json : existing.answer_json
    );
    if (problems.length) return res.status(400).json({ error: 'Invalid question.', details: problems });
  }

  const allowed = ['domain','question_text','option_json','answer_json','explanation_text',
                   'difficulty','question_type','status','module_id'];
  const updates = ['version = version + 1', 'updated_by = ?', 'updated_at = ?'];
  const vals    = [req.user.sub, now()];

  for (const key of allowed) {
    if (key in req.body) {
      updates.push(`${key} = ?`);
      vals.push(['option_json','answer_json'].includes(key)
        ? (typeof req.body[key] === 'string' ? req.body[key] : jsonCol(req.body[key], req.isPg))
        : req.body[key]);
    }
  }

  vals.push(questionId);
  await req.db.run(`UPDATE question_bank SET ${updates.join(', ')} WHERE id = ?`, vals);

  // Revision snapshot
  const prevJson = jsonCol({
    question_text: existing.question_text,
    option_json  : existing.option_json,
    answer_json  : existing.answer_json,
    difficulty   : existing.difficulty,
    status       : existing.status,
    version      : existing.version,
  }, req.isPg);
  await req.db.run(
    `INSERT INTO question_revisions (question_id, changed_by, change_type, previous_data_json, new_data_json, changed_at)
     VALUES (?, ?, 'edit', ?, ?, ?)`,
    [questionId, req.user.sub, prevJson, jsonCol(req.body, req.isPg), now()]
  );

  const question = await req.db.get('SELECT * FROM question_bank WHERE id = ?', [questionId]);
  question.option_json = parseJson(question.option_json, []);
  question.answer_json = parseJson(question.answer_json, []);
  res.json({ question });
}));

/** DELETE /api/admin/question-bank/:questionId — Archive (soft-delete) a question */
router.delete('/:questionId', adminRequired, asyncHandler(async (req, res) => {
  const { questionId } = req.params;
  const existing = await req.db.get('SELECT id, status FROM question_bank WHERE id = ?', [questionId]);
  if (!existing) return res.status(404).json({ error: 'Question not found.' });

  const ts = now();
  await req.db.run(
    `UPDATE question_bank SET status = 'archived', updated_at = ?, updated_by = ? WHERE id = ?`,
    [ts, req.user.sub, questionId]
  );
  await req.db.run(
    `INSERT INTO question_revisions (question_id, changed_by, change_type, previous_data_json, changed_at)
     VALUES (?, ?, 'archive', ?, ?)`,
    [questionId, req.user.sub, jsonCol({ previous_status: existing.status }, req.isPg), ts]
  );
  res.json({ ok: true, archived: questionId });
}));

/** GET /api/admin/question-bank/:questionId/revisions — Full edit history */
router.get('/:questionId/revisions', adminRequired, asyncHandler(async (req, res) => {
  const revisions = await req.db.all(
    `SELECT r.*, u.display_name AS changed_by_name
     FROM question_revisions r
     LEFT JOIN users u ON u.id = r.changed_by
     WHERE r.question_id = ?
     ORDER BY r.changed_at DESC`,
    [req.params.questionId]
  );
  revisions.forEach(r => {
    r.previous_data_json = parseJson(r.previous_data_json, null);
    r.new_data_json      = parseJson(r.new_data_json, null);
  });
  res.json({ revisions });
}));

/** POST /api/admin/question-bank/export-js — Export as JS module */
router.post('/export-js', adminRequired, asyncHandler(async (req, res) => {
  const { course_id, module_id } = req.body;
  if (!course_id) return res.status(400).json({ error: 'course_id required.' });

  const params = [course_id];
  let sql = `SELECT * FROM question_bank WHERE course_id = ? AND status = 'published'`;
  if (module_id) { sql += ' AND module_id = ?'; params.push(module_id); }
  sql += ' ORDER BY created_at ASC';

  const questions = await req.db.all(sql, params);

  const exportData = questions.map(q => ({
    id          : q.id,
    domain      : q.domain,
    difficulty  : q.difficulty,
    type        : q.question_type,
    question    : q.question_text,
    options     : parseJson(q.option_json, []),
    answer      : parseJson(q.answer_json, []),
    explanation : q.explanation_text || '',
  }));

  const jsContent = `// Auto-generated by Study Buddy Question Bank Export\n// Course: ${course_id}\n// Generated: ${now()}\n// Questions: ${exportData.length}\n\nconst QUIZ_BANK = ${JSON.stringify(exportData, null, 2)};\n\nif (typeof module !== 'undefined') module.exports = QUIZ_BANK;\n`;

  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Content-Disposition', `attachment; filename="quiz_bank_${course_id}.js"`);
  res.send(jsContent);
}));

module.exports = router;
