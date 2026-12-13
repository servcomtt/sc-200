'use strict';

/**
 * Course routes: list courses, course detail with modules.
 */

const { Router } = require('express');
const { authRequired, adminRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { cacheMiddleware } = require('../utils/cache');

const router = Router();

/** GET /api/courses — list active courses the user is enrolled in */
// Per-user data, not cached globally — caching would leak data across users
router.get('/', authRequired, asyncHandler(async (req, res) => {
  const courses = await req.db.all(
    `SELECT c.id, c.slug, c.exam_code, c.title, c.description, c.vendor,
            c.version, c.chapter_count, c.passing_score, e.enrolled_at, e.expires_at
     FROM courses c
     JOIN course_enrollments e ON e.course_id = c.id AND e.user_id = ? AND e.is_active = 1
     WHERE c.is_active = 1
     ORDER BY c.title`,
    [req.user.sub]
  );
  res.json(courses);
}));

/** GET /api/courses/:slug — course detail + modules */
router.get('/:slug', authRequired, asyncHandler(async (req, res) => {
  const course = await req.db.get(
    `SELECT c.* FROM courses c
     JOIN course_enrollments e ON e.course_id = c.id AND e.user_id = ? AND e.is_active = 1
     WHERE c.slug = ? AND c.is_active = 1`,
    [req.user.sub, req.params.slug]
  );
  if (!course) return res.status(404).json({ error: 'Course not found or not enrolled.' });

  const modules = await req.db.all(
    `SELECT id, slug, title, sort_order, topic_count, flashcard_count, quiz_question_count
     FROM modules WHERE course_id = ? AND is_active = 1 ORDER BY sort_order`,
    [course.id]
  );
  res.json({ ...course, modules });
}));

module.exports = router;
