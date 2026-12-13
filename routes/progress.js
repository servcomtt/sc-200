'use strict';

/**
 * Progress routes: save/retrieve module progress, mark complete.
 */

const { Router } = require('express');
const { authRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson, jsonCol } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const { ModuleSlugParam, SaveProgressBody } = require('../utils/validation');

const router = Router();

/** GET /api/progress/:courseSlug — all module progress for current user + course */
router.get('/:courseSlug', authRequired, asyncHandler(async (req, res) => {
  const course = await req.db.get('SELECT id FROM courses WHERE slug = ?', [req.params.courseSlug]);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  const rows = await req.db.all(
    `SELECT mp.*, m.slug AS module_slug
     FROM module_progress mp
     JOIN modules m ON m.id = mp.module_id
     WHERE mp.user_id = ? AND mp.course_id = ?`,
    [req.user.sub, course.id]
  );

  // Convert to { ch1: {...}, ch2: {...} } map matching client state shape
  const result = {};
  rows.forEach(r => {
    result[r.module_slug] = {
      progress_pct:    r.progress_pct,
      active_tab:      r.active_tab,
      topics_seen:     parseJson(r.topics_seen, []),
      topic_current:   r.topic_current,
      flashcard_index: r.flashcard_index,
      quiz_index:      r.quiz_index,
      quiz_score:      r.quiz_score,
      quiz_correct:    r.quiz_correct,
      quiz_attempted:  r.quiz_attempted,
      notes_text:      r.notes_text,
      is_complete:     !!r.is_complete,
      completed_at:    r.completed_at,
      last_active_at:  r.last_active_at
    };
  });
  res.json(result);
}));

/** PUT /api/progress/:courseSlug/:moduleSlug — upsert module progress */
router.put('/:courseSlug/:moduleSlug', authRequired, validate(ModuleSlugParam, 'params'), validate(SaveProgressBody), asyncHandler(async (req, res) => {
  const { courseSlug, moduleSlug } = req.params;

  const course = await req.db.get('SELECT id FROM courses WHERE slug = ?', [courseSlug]);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  const module = await req.db.get(
    'SELECT id FROM modules WHERE course_id = ? AND slug = ?', [course.id, moduleSlug]
  );
  if (!module) return res.status(404).json({ error: 'Module not found.' });

  const p = req.body;
  const existing = await req.db.get(
    'SELECT id FROM module_progress WHERE user_id = ? AND module_id = ?',
    [req.user.sub, module.id]
  );

  const topicsSeen = jsonCol(Array.isArray(p.topics_seen) ? p.topics_seen : [], req.isPg);
  const ts = now();

  if (existing) {
    await req.db.run(
      `UPDATE module_progress SET
        active_tab = ?, topics_seen = ?, topic_current = ?,
        flashcard_index = ?, quiz_index = ?, quiz_score = ?,
        quiz_correct = ?, quiz_attempted = ?,
        progress_pct = ?, notes_text = ?,
        last_active_at = ?, updated_at = ?
       WHERE id = ?`,
      [
        p.active_tab      ?? 0,
        topicsSeen,
        p.topic_current   ?? 0,
        p.flashcard_index ?? 0,
        p.quiz_index      ?? 0,
        p.quiz_score      ?? null,
        p.quiz_correct    ?? 0,
        p.quiz_attempted  ?? 0,
        p.progress_pct    ?? 0,
        p.notes_text      ?? null,
        ts, ts,
        existing.id
      ]
    );
  } else {
    await req.db.run(
      `INSERT INTO module_progress
        (id, user_id, module_id, course_id, active_tab, topics_seen, topic_current,
         flashcard_index, quiz_index, quiz_score, quiz_correct, quiz_attempted,
         progress_pct, notes_text, last_active_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuid(), req.user.sub, module.id, course.id,
        p.active_tab      ?? 0,
        topicsSeen,
        p.topic_current   ?? 0,
        p.flashcard_index ?? 0,
        p.quiz_index      ?? 0,
        p.quiz_score      ?? null,
        p.quiz_correct    ?? 0,
        p.quiz_attempted  ?? 0,
        p.progress_pct    ?? 0,
        p.notes_text      ?? null,
        ts, ts
      ]
    );
  }
  res.json({ ok: true });
}));

/** POST /api/progress/:courseSlug/:moduleSlug/complete — mark chapter complete */
router.post('/:courseSlug/:moduleSlug/complete', authRequired, asyncHandler(async (req, res) => {
  const { courseSlug, moduleSlug } = req.params;
  const course = await req.db.get('SELECT id FROM courses WHERE slug = ?', [courseSlug]);
  const module = await req.db.get('SELECT id FROM modules WHERE course_id = ? AND slug = ?', [course?.id, moduleSlug]);
  if (!course || !module) return res.status(404).json({ error: 'Not found.' });

  const ts = now();
  await req.db.run(
    `INSERT INTO module_progress (id, user_id, module_id, course_id, progress_pct, is_complete, completed_at, last_active_at, updated_at)
     VALUES (?, ?, ?, ?, 100, 1, ?, ?, ?)
     ON CONFLICT (user_id, module_id) DO UPDATE SET
       progress_pct = 100, is_complete = 1, completed_at = ?, last_active_at = ?, updated_at = ?`,
    [uuid(), req.user.sub, module.id, course.id, ts, ts, ts, ts, ts, ts]
  );

  // Check if all modules complete → auto-issue certificate
  const allMods = await req.db.all('SELECT id FROM modules WHERE course_id = ? AND is_active = 1', [course.id]);
  const doneMods = await req.db.all(
    'SELECT id FROM module_progress WHERE user_id = ? AND course_id = ? AND is_complete = 1',
    [req.user.sub, course.id]
  );
  let certificate = null;
  if (doneMods.length >= allMods.length) {
    const issueCertificate = require('../utils/certificates').issueCertificate;
    const existing = await req.db.get(
      'SELECT * FROM completion_certificates WHERE user_id = ? AND course_id = ? AND is_valid = 1',
      [req.user.sub, course.id]
    );
    if (!existing) {
      certificate = await issueCertificate(req.db, req.isPg, req.user.sub, course.id, courseSlug);
    } else {
      certificate = existing;
    }
  }
  res.json({ ok: true, certificate });
}));

module.exports = router;
