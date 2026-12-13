'use strict';

/**
 * Database Indexes Migration Script
 *
 * Adds performance-optimizing indexes to frequently queried columns.
 * Safe to run on an existing database — uses IF NOT EXISTS to skip
 * indexes that are already present.
 *
 * Usage:
 *   node scripts/add-indexes.js [db_path]
 *
 * Default DB path: db/sc200.db (from env or project root)
 */

const path = require('path');
const fs = require('fs');

const dbPath = process.argv[2] || process.env.DB_PATH || path.join(__dirname, '..', 'db', 'sc200.db');

// Open database
let db;
try {
  const { openSqlite } = require('../db/sqlite-open');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const { db: sqlite } = openSqlite(dbPath);
  db = sqlite;
} catch (err) {
  console.error(`Failed to open database at ${dbPath}:`, err.message);
  process.exit(1);
}

// Bootstrap schema if the database is empty
const schemaPath = path.join(__dirname, '..', 'db', 'schema.sqlite.sql');
if (fs.existsSync(schemaPath)) {
  const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSQL);
}
const qbankSchemaPath = path.join(__dirname, '..', 'db', 'schema.qbank.sqlite.sql');
if (fs.existsSync(qbankSchemaPath)) {
  const qbankSQL = fs.readFileSync(qbankSchemaPath, 'utf8');
  db.exec(qbankSQL);
}

const additionalIndexes = [
  // ── Module Progress: faster lookups by module_id ──
  // The existing index is on (user_id) and (user_id, course_id).
  // Adding (module_id) helps admin queries that scan all users for a module.
  `CREATE INDEX IF NOT EXISTS idx_progress_module ON module_progress (module_id)`,

  // ── Module Progress: faster completed module queries ──
  `CREATE INDEX IF NOT EXISTS idx_progress_complete ON module_progress (user_id, is_complete)`,

  // ── Quiz Attempts: faster score aggregation ──
  // Existing: (user_id), (module_id), (user_id, quiz_type)
  // Adding (course_id) helps course-level quiz reports
  `CREATE INDEX IF NOT EXISTS idx_quiz_attempts_course ON quiz_attempts (course_id)`,

  // ── Quiz Attempts: faster completed-at queries ──
  `CREATE INDEX IF NOT EXISTS idx_quiz_attempts_completed ON quiz_attempts (user_id, completed_at)`,

  // ── Lab Attempts: faster user+lab lookups ──
  // Existing: (user_id), (lab_id), (status)
  // Composite index for the common query pattern
  `CREATE INDEX IF NOT EXISTS idx_lab_attempts_user_lab ON lab_attempts (user_id, lab_id)`,

  // ── Course Enrollments: faster active enrollment check ──
  // Existing: (user_id), (course_id)
  // Adding is_active filter for enrollment queries
  `CREATE INDEX IF NOT EXISTS idx_enrollments_active ON course_enrollments (user_id, is_active)`,

  // ── Question Bank: faster domain+status queries ──
  // Existing: (course_id), (module_id), (status), (difficulty), (domain)
  // Composite index for the common filter pattern
  `CREATE INDEX IF NOT EXISTS idx_qbank_course_status ON question_bank (course_id, status)`,

  // ── Question Bank: faster domain+difficulty queries ──
  `CREATE INDEX IF NOT EXISTS idx_qbank_domain_difficulty ON question_bank (domain, difficulty)`,

  // ── Question Import Jobs: faster instructor+status queries ──
  `CREATE INDEX IF NOT EXISTS idx_qjobs_instructor_status ON question_import_jobs (instructor_user_id, status)`,

  // ── Question Import Items: faster job+status queries ──
  `CREATE INDEX IF NOT EXISTS idx_qitems_job_status ON question_import_items (import_job_id, review_status)`,

  // ── Completion Certificates: faster user+course lookup ──
  `CREATE INDEX IF NOT EXISTS idx_certs_user_course ON completion_certificates (user_id, course_id)`,

  // ── Users: faster last_seen queries ──
  `CREATE INDEX IF NOT EXISTS idx_users_last_seen ON users (last_seen_at)`,

  // ── Labs: faster activity_id lookup ──
  `CREATE INDEX IF NOT EXISTS idx_labs_activity ON labs (activity_id)`,
];

let applied = 0;
let errors = 0;

for (const sql of additionalIndexes) {
  try {
    db.exec(sql);
    applied++;
    console.log(`✓ ${sql.substring(0, 80)}...`);
  } catch (err) {
    errors++;
    console.error(`✗ Failed: ${sql.substring(0, 80)}... — ${err.message}`);
  }
}

console.log(`\nDone. ${applied} indexes applied, ${errors} errors.`);
process.exit(errors > 0 ? 1 : 0);
