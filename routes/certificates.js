'use strict';

/**
 * Certificate routes: list user certificates, verify public certificate.
 */

const { Router } = require('express');
const { authRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');

const router = Router();

/** GET /api/certificates — current user's certificates */
router.get('/', authRequired, asyncHandler(async (req, res) => {
  const certs = await req.db.all(
    `SELECT cc.*, c.title AS course_title, c.slug AS course_slug, c.exam_code
     FROM completion_certificates cc
     JOIN courses c ON c.id = cc.course_id
     WHERE cc.user_id = ? AND cc.is_valid = 1
     ORDER BY cc.issued_at DESC`,
    [req.user.sub]
  );
  res.json(certs);
}));

/** GET /api/certificates/:certNumber — verify a certificate (public) */
router.get('/:certNumber', asyncHandler(async (req, res) => {
  const cert = await req.db.get(
    `SELECT cc.certificate_number, cc.overall_score, cc.modules_completed,
            cc.total_modules, cc.issued_at, cc.is_valid,
            u.display_name AS student_name,
            c.title AS course_title, c.exam_code
     FROM completion_certificates cc
     JOIN users u ON u.id = cc.user_id
     JOIN courses c ON c.id = cc.course_id
     WHERE cc.certificate_number = ?`,
    [req.params.certNumber]
  );
  if (!cert) return res.status(404).json({ error: 'Certificate not found.' });
  res.json(cert);
}));

module.exports = router;
