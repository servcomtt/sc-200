'use strict';

/**
 * Quiz routes: record quiz attempts.
 */

const { Router } = require('express');
const { authRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, jsonCol } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const { QuizAttemptBody } = require('../utils/validation');

const router = Router();

/** POST /api/quiz/attempts — record a completed quiz attempt */
router.post('/attempts', authRequired, validate(QuizAttemptBody), asyncHandler(async (req, res) => {
  const { course_slug, module_slug, quiz_type, mode, question_count,
          correct_count, score, topics_filter, answer_json } = req.body;

  const course = await req.db.get('SELECT id FROM courses WHERE slug = ?', [course_slug]);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  let module_id = null;
  if (module_slug) {
    const mod = await req.db.get('SELECT id FROM modules WHERE course_id = ? AND slug = ?', [course.id, module_slug]);
    module_id = mod?.id || null;
  }

  const id = uuid();
  await req.db.run(
    `INSERT INTO quiz_attempts
      (id, user_id, course_id, module_id, quiz_type, mode, question_count,
       correct_count, score, topics_filter, answer_json, completed_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, req.user.sub, course.id, module_id,
      quiz_type || 'chapter', mode || 'training',
      question_count || 0, correct_count || 0, score ?? null,
      jsonCol(topics_filter || null, req.isPg), jsonCol(answer_json || null, req.isPg),
      now(), now()
    ]
  );
  res.status(201).json({ attempt_id: id });
}));

module.exports = router;
