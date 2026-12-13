'use strict';

/**
 * Certificate utilities: issue completion certificates.
 */

const { now, uuid, jsonCol } = require('./helpers');
const config = require('./config');

let _certSeq = 0;

/**
 * Generate the next certificate number for a course.
 * Format: SC200-DA0001-2026-00042
 *
 * @param {Object} db - Database object
 * @param {string} courseSlug - Course slug
 * @returns {Promise<string>} Certificate number
 */
async function nextCertNumber(db, courseSlug) {
  const year = new Date().getFullYear();
  const count = await db.get(
    'SELECT COUNT(*) AS n FROM completion_certificates WHERE course_id IN (SELECT id FROM courses WHERE slug = ?)',
    [courseSlug]
  );
  _certSeq = (count ? Number(count.n || count.count) : 0) + 1;
  const slug = courseSlug.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6);
  return `${config.CERT_PREFIX}-${slug}-${year}-${String(_certSeq).padStart(5, '0')}`;
}

/**
 * Issue a completion certificate for a user.
 *
 * @param {Object} db - Database object
 * @param {boolean} isPg - Whether the database is PostgreSQL
 * @param {string} userId - User ID
 * @param {string} courseId - Course ID
 * @param {string} courseSlug - Course slug
 * @returns {Promise<Object>} Certificate object
 */
async function issueCertificate(db, isPg, userId, courseId, courseSlug) {
  const ts = now();
  const certNum = await nextCertNumber(db, courseSlug);

  // Calculate stats
  const progress = await db.all(
    'SELECT progress_pct, quiz_score FROM module_progress WHERE user_id = ? AND course_id = ?',
    [userId, courseId]
  );
  const totalMods = await db.get(
    'SELECT COUNT(*) AS n FROM modules WHERE course_id = ? AND is_active = 1', [courseId]
  );
  const avgScore = progress.length
    ? Math.round(progress.reduce((s, r) => s + (r.quiz_score || 0), 0) / progress.length)
    : 0;

  const id = uuid();
  await db.run(
    `INSERT INTO completion_certificates
      (id, user_id, course_id, certificate_number, overall_score,
       modules_completed, total_modules, issued_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, courseId, certNum, avgScore, progress.length, Number(totalMods?.n || totalMods?.count || 0), ts]
  );
  return { id, certificate_number: certNum, overall_score: avgScore, issued_at: ts };
}

module.exports = { issueCertificate, nextCertNumber };
