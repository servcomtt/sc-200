'use strict';

/**
 * Webhook routes: lab completion webhook from the Lab Orchestrator.
 */

const { Router } = require('express');
const { asyncHandler } = require('../utils/errors');
const { now, jsonCol } = require('../utils/helpers');
const config = require('../utils/config');
const { secretsEqual } = require('../middleware/security');
const { validate } = require('../utils/validation');
const { LabWebhookBody } = require('../utils/validation');

const router = Router();

/**
 * POST /api/labs/webhook/complete
 * Called by the Lab Orchestrator when a student submits a lab exercise.
 */
router.post('/labs/webhook/complete', validate(LabWebhookBody), asyncHandler(async (req, res) => {
  // ── Authenticate the orchestrator ─────────────────────────────────────────
  const incoming = req.headers['x-webhook-secret'];
  if (!secretsEqual(incoming, config.WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid or missing webhook secret.' });
  }

  const {
    attempt_id, user_id, activity_id,
    score, passed, time_spent_s,
    answer_json, feedback_json
  } = req.body;

  if (!attempt_id) return res.status(400).json({ error: 'attempt_id is required.' });

  // ── Validate attempt belongs to the user ──────────────────────────────────
  const attempt = await req.db.get(
    'SELECT id, status FROM lab_attempts WHERE id = ? AND user_id = ?',
    [attempt_id, user_id]
  );
  if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
  if (attempt.status === 'submitted')
    return res.status(409).json({ error: 'Attempt already submitted.' });

  // ── Persist result ────────────────────────────────────────────────────────
  const ts = now();
  await req.db.run(
    `UPDATE lab_attempts SET
       status       = 'submitted',
       score        = ?,
       passed       = ?,
       time_spent_s = ?,
       answer_json  = ?,
       feedback_json = ?,
       submitted_at = ?
     WHERE id = ?`,
    [
      score        ?? null,
      passed       ?? 0,
      time_spent_s ?? null,
      jsonCol(answer_json   || null, req.isPg),
      jsonCol(feedback_json || null, req.isPg),
      ts,
      attempt_id
    ]
  );

  // ── Log a completion event ────────────────────────────────────────────────
  const labRow = await req.db.get(
    'SELECT lab_id FROM lab_attempts WHERE id = ?', [attempt_id]
  );
  if (labRow) {
    await req.db.run(
      `INSERT INTO lab_event_log (attempt_id, user_id, lab_id, event_type, payload_json, created_at)
       VALUES (?, ?, ?, 'docker_submit', ?, ?)`,
      [attempt_id, user_id, labRow.lab_id,
       jsonCol({ activity_id, score, passed, time_spent_s }, req.isPg),
       ts]
    );
  }

  console.log(`[WEBHOOK] Lab submitted — attempt ${attempt_id} | score ${score} | passed ${passed}`);
  res.json({ ok: true, attempt_id });
}));

module.exports = router;
