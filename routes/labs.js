'use strict';

/**
 * Lab routes: list labs, start/submit attempts, event logging, attempt history.
 */

const { Router } = require('express');
const { authRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson, jsonCol } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const { LabListParams, LabAttemptBody, LabSubmitBody, LabEventBody, LabAttemptsQuery } = require('../utils/validation');

const router = Router();

/** GET /api/labs/:courseSlug/:moduleSlug — list labs for a module */
router.get('/:courseSlug/:moduleSlug', authRequired, validate(LabListParams, 'params'), asyncHandler(async (req, res) => {
  const { courseSlug, moduleSlug } = req.params;
  const labs = await req.db.all(
    `SELECT l.id, l.activity_id, l.title, l.lab_type, l.instructions,
            l.max_score, l.passing_score, l.time_limit_s,
            (SELECT COUNT(*) FROM lab_attempts la
             WHERE la.lab_id = l.id AND la.user_id = ? AND la.status = 'submitted') AS attempts_submitted,
            (SELECT MAX(la.score) FROM lab_attempts la
             WHERE la.lab_id = l.id AND la.user_id = ? AND la.status = 'submitted') AS best_score
     FROM labs l
     JOIN modules m ON m.id = l.module_id
     JOIN courses c ON c.id = m.course_id
     WHERE c.slug = ? AND m.slug = ? AND l.is_active = 1
     ORDER BY l.sort_order`,
    [req.user.sub, req.user.sub, courseSlug, moduleSlug]
  );
  res.json(labs);
}));

/** POST /api/labs/attempts — start a new lab attempt */
router.post('/attempts', authRequired, validate(LabAttemptBody), asyncHandler(async (req, res) => {
  const { activity_id } = req.body;
  if (!activity_id) return res.status(400).json({ error: 'activity_id required.' });

  const lab = await req.db.get('SELECT * FROM labs WHERE activity_id = ? AND is_active = 1', [activity_id]);
  if (!lab) return res.status(404).json({ error: 'Lab not found.' });

  // Check entitlement (skip for admins/instructors)
  if (req.user.role === 'student') {
    const ent = await req.db.get(
      `SELECT id, expires_at, max_attempts FROM user_lab_entitlements
       WHERE user_id = ? AND lab_id = ?`,
      [req.user.sub, lab.id]
    );
    if (!ent) return res.status(403).json({ error: 'Not entitled to this lab.' });
    if (ent.expires_at && new Date(ent.expires_at) < new Date())
      return res.status(403).json({ error: 'Lab entitlement expired.' });
    if (ent.max_attempts != null) {
      const used = await req.db.get(
        'SELECT COUNT(*) AS n FROM lab_attempts WHERE user_id = ? AND lab_id = ? AND status = ?',
        [req.user.sub, lab.id, 'submitted']
      );
      const n = Number(used?.n || used?.count || 0);
      if (n >= ent.max_attempts)
        return res.status(403).json({ error: `Maximum ${ent.max_attempts} attempt(s) reached.` });
    }
  }

  const prevAttempts = await req.db.get(
    'SELECT COUNT(*) AS n FROM lab_attempts WHERE user_id = ? AND lab_id = ?',
    [req.user.sub, lab.id]
  );
  const attemptNum = Number(prevAttempts?.n || prevAttempts?.count || 0) + 1;
  const id = uuid();

  await req.db.run(
    `INSERT INTO lab_attempts (id, user_id, lab_id, attempt_number, status, started_at, created_at)
     VALUES (?, ?, ?, ?, 'in_progress', ?, ?)`,
    [id, req.user.sub, lab.id, attemptNum, now(), now()]
  );
  res.status(201).json({ attempt_id: id, attempt_number: attemptNum, lab });
}));

/** PUT /api/labs/attempts/:id — submit or update an attempt */
router.put('/attempts/:id', authRequired, validate(LabSubmitBody), asyncHandler(async (req, res) => {
  const attempt = await req.db.get(
    'SELECT * FROM lab_attempts WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.sub]
  );
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
  if (attempt.status === 'submitted')
    return res.status(409).json({ error: 'Attempt already submitted.' });

  const { status, score, passed, time_spent_s, answer_json, feedback_json } = req.body;
  const ts = now();
  await req.db.run(
    `UPDATE lab_attempts SET
       status = ?, score = ?, passed = ?, time_spent_s = ?,
       answer_json = ?, feedback_json = ?,
       submitted_at = CASE WHEN ? = 'submitted' THEN ? ELSE submitted_at END
     WHERE id = ?`,
    [
      status || attempt.status,
      score  ?? attempt.score,
      passed ?? attempt.passed,
      time_spent_s ?? attempt.time_spent_s,
      jsonCol(answer_json || parseJson(attempt.answer_json, null), req.isPg),
      jsonCol(feedback_json || parseJson(attempt.feedback_json, null), req.isPg),
      status, ts,
      attempt.id
    ]
  );
  res.json({ ok: true });
}));

/** POST /api/labs/attempts/:id/events — append to event log */
router.post('/attempts/:id/events', authRequired, validate(LabEventBody), asyncHandler(async (req, res) => {
  const attempt = await req.db.get(
    'SELECT id, lab_id FROM lab_attempts WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.sub]
  );
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });

  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const e of events) {
    await req.db.run(
      `INSERT INTO lab_event_log (attempt_id, user_id, lab_id, event_type, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [attempt.id, req.user.sub, attempt.lab_id, e.event_type, jsonCol(e.payload || null, req.isPg), e.ts || now()]
    );
  }
  res.json({ ok: true, inserted: events.length });
}));

/** GET /api/labs/attempts — current user's attempt history */
router.get('/attempts', authRequired, validate(LabAttemptsQuery, 'query'), asyncHandler(async (req, res) => {
  const { activity_id, limit = 20, offset = 0 } = req.query;
  const params = [req.user.sub];
  let where = 'la.user_id = ?';
  if (activity_id) { where += ' AND l.activity_id = ?'; params.push(activity_id); }
  params.push(Number(limit), Number(offset));

  const rows = await req.db.all(
    `SELECT la.id, la.attempt_number, la.status, la.score, la.passed,
            la.time_spent_s, la.started_at, la.submitted_at,
            l.activity_id, l.title AS lab_title, l.lab_type
     FROM lab_attempts la
     JOIN labs l ON l.id = la.lab_id
     WHERE ${where}
     ORDER BY la.created_at DESC
     LIMIT ? OFFSET ?`,
    params
  );
  res.json(rows);
}));

module.exports = router;
