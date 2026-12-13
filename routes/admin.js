'use strict';

/**
 * Admin routes: user management, reports, enrollment, admin course/module listing.
 */

const { Router } = require('express');
const { adminRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const { AdminUsersQuery, AdminEnrollBody, AdminReportsQuery } = require('../utils/validation');
const { cacheMiddleware } = require('../utils/cache');

const router = Router();

/** GET /api/admin/courses — list ALL courses (admin only, for dropdowns) */
// Shared data — safe to cache for 5 minutes
router.get('/courses', adminRequired, cacheMiddleware(300), asyncHandler(async (req, res) => {
  const courses = await req.db.all(
    `SELECT id, slug, exam_code, title, vendor, chapter_count FROM courses WHERE is_active = 1 ORDER BY title`,
    []
  );
  res.json({ courses });
}));

/** GET /api/admin/courses/:courseId/modules — list modules for a course (admin only) */
// Shared data — safe to cache for 5 minutes
router.get('/courses/:courseId/modules', adminRequired, cacheMiddleware(300, (req) => `admin:modules:${req.params.courseId}`), asyncHandler(async (req, res) => {
  const modules = await req.db.all(
    `SELECT id, slug, title, sort_order FROM modules WHERE course_id = ? AND is_active = 1 ORDER BY sort_order`,
    [req.params.courseId]
  );
  res.json({ modules });
}));

/** GET /api/admin/users — paginated user list */
router.get('/users', adminRequired, validate(AdminUsersQuery, 'query'), asyncHandler(async (req, res) => {
  const { limit = 50, offset = 0, search } = req.query;
  const params = [];
  let where = '1=1';
  if (search) { where += ' AND (u.email LIKE ? OR u.display_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  params.push(Number(limit), Number(offset));

  const users = await req.db.all(
    `SELECT u.id, u.email, u.display_name, u.role, u.is_active,
            u.created_at, u.last_seen_at,
            COUNT(e.id) AS enrolled_courses
     FROM users u
     LEFT JOIN course_enrollments e ON e.user_id = u.id AND e.is_active = 1
     WHERE ${where}
     GROUP BY u.id, u.email, u.display_name, u.role, u.is_active, u.created_at, u.last_seen_at
     ORDER BY u.created_at DESC
     LIMIT ? OFFSET ?`,
    params
  );
  res.json(users);
}));

/** GET /api/admin/users/:userId/progress — one user's full progress */
router.get('/users/:userId/progress', adminRequired, asyncHandler(async (req, res) => {
  const rows = await req.db.all(
    `SELECT mp.*, m.slug AS module_slug, m.title AS module_title, c.slug AS course_slug
     FROM module_progress mp
     JOIN modules m ON m.id = mp.module_id
     JOIN courses c ON c.id = mp.course_id
     WHERE mp.user_id = ?
     ORDER BY c.slug, m.sort_order`,
    [req.params.userId]
  );
  rows.forEach(r => { r.topics_seen = parseJson(r.topics_seen, []); });
  res.json(rows);
}));

/** GET /api/admin/reports/completion — completion rates per module */
router.get('/reports/completion', adminRequired, validate(AdminReportsQuery, 'query'), asyncHandler(async (req, res) => {
  const { course_slug } = req.query;
  const params = course_slug ? [course_slug] : [];
  const courseFilter = course_slug ? 'AND c.slug = ?' : '';

  const rows = await req.db.all(
    `SELECT c.slug AS course_slug, m.slug AS module_slug, m.title,
            COUNT(DISTINCT e.user_id)                                              AS enrolled,
            COUNT(DISTINCT mp.user_id) FILTER (WHERE mp.is_complete = 1)          AS completed,
            ROUND(AVG(mp.progress_pct), 1)                                         AS avg_progress,
            ROUND(AVG(mp.quiz_score), 1)                                           AS avg_quiz_score
     FROM courses c
     JOIN modules m                  ON m.course_id = c.id AND m.is_active = 1
     JOIN course_enrollments e       ON e.course_id = c.id AND e.is_active = 1
     LEFT JOIN module_progress mp    ON mp.module_id = m.id AND mp.user_id = e.user_id
     WHERE c.is_active = 1 ${courseFilter}
     GROUP BY c.slug, m.id, m.slug, m.title
     ORDER BY c.slug, m.sort_order`,
    params
  );
  res.json(rows);
}));

/** GET /api/admin/reports/labs — lab performance */
router.get('/reports/labs', adminRequired, asyncHandler(async (req, res) => {
  const rows = await req.db.all(
    `SELECT l.activity_id, l.title, l.lab_type,
            m.slug AS module_slug, c.slug AS course_slug,
            COUNT(la.id)                                                           AS total_attempts,
            COUNT(la.id) FILTER (WHERE la.status = 'submitted')                   AS submitted,
            COUNT(la.id) FILTER (WHERE la.passed = 1)                             AS passed,
            ROUND(100.0 * COUNT(la.id) FILTER (WHERE la.passed = 1)
                       / NULLIF(COUNT(la.id) FILTER (WHERE la.status='submitted'),0),1) AS pass_rate,
            ROUND(AVG(la.score) FILTER (WHERE la.status = 'submitted'), 1)         AS avg_score,
            ROUND(AVG(la.time_spent_s) FILTER (WHERE la.status = 'submitted'), 0)  AS avg_time_s,
            COUNT(DISTINCT la.user_id)                                             AS unique_users
     FROM labs l
     JOIN modules m    ON m.id = l.module_id
     JOIN courses c    ON c.id = m.course_id
     LEFT JOIN lab_attempts la ON la.lab_id = l.id
     GROUP BY l.id, l.activity_id, l.title, l.lab_type, m.slug, c.slug
     ORDER BY pass_rate ASC NULLS LAST`,
    []
  );
  res.json(rows);
}));

/** GET /api/admin/reports/activity — daily active users (last 30 days) */
router.get('/reports/activity', adminRequired, asyncHandler(async (req, res) => {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const rows = await req.db.all(
    `SELECT substr(last_active_at, 1, 10) AS activity_date,
            course_id,
            COUNT(DISTINCT user_id)       AS dau
     FROM module_progress
     WHERE last_active_at >= ?
     GROUP BY substr(last_active_at, 1, 10), course_id
     ORDER BY activity_date DESC`,
    [cutoff]
  );
  res.json(rows);
}));

/** POST /api/admin/enroll — enroll a user in a course */
router.post('/enroll', adminRequired, validate(AdminEnrollBody), asyncHandler(async (req, res) => {
  const { user_id, course_slug, expires_at } = req.body;
  if (!user_id || !course_slug) return res.status(400).json({ error: 'user_id and course_slug required.' });

  const course = await req.db.get('SELECT id FROM courses WHERE slug = ?', [course_slug]);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  await req.db.run(
    `INSERT INTO course_enrollments (id, user_id, course_id, enrolled_by, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, 1)
     ON CONFLICT (user_id, course_id) DO UPDATE SET is_active = 1, expires_at = ?, enrolled_by = ?`,
    [uuid(), user_id, course.id, req.user.sub, expires_at || null,
     expires_at || null, req.user.sub]
  );

  // Auto-grant all lab entitlements for this course
  const labs = await req.db.all(
    'SELECT l.id FROM labs l JOIN modules m ON m.id = l.module_id WHERE m.course_id = ? AND l.is_active = 1',
    [course.id]
  );
  for (const lab of labs) {
    await req.db.run(
      `INSERT INTO user_lab_entitlements (id, user_id, lab_id, granted_by)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, lab_id) DO NOTHING`,
      [uuid(), user_id, lab.id, req.user.sub]
    );
  }
  res.json({ ok: true, labs_granted: labs.length });
}));

module.exports = router;
