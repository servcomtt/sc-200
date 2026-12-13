#!/usr/bin/env node
'use strict';

/**
 * SQLite migration: allow question_type 'hotspot' and 'dragdrop' in question_bank and
 * question_import_items. SQLite cannot alter a CHECK constraint, so each table is rebuilt
 * (SQLite's documented 12-step procedure). Idempotent; back up the .db file first.
 *
 *   node scripts/migrate-question-types.js [path/to/sc200.db]
 * PostgreSQL: run db/migrations/20261129_question_types.pg.sql instead.
 */

const path = require('path');
const { openSqlite } = require('../db/sqlite-open');

const OLD = "('single','multi','true_false')";
const NEW = "('single','multi','true_false','hotspot','dragdrop')";
const TABLES = ['question_bank', 'question_import_items'];

function migrate(db) {
  const exec = (sql) => db.exec(sql);
  const all = (sql, ...p) => db.prepare(sql).all(...p);
  const result = {};

  exec('PRAGMA foreign_keys = OFF');
  exec('PRAGMA legacy_alter_table = ON'); // views may reference these tables
  try {
    for (const table of TABLES) {
      const row = all("SELECT sql FROM sqlite_master WHERE type='table' AND name=?", table)[0];
      if (!row) { result[table] = 'missing'; continue; }
      const compact = row.sql.replace(/\s+/g, '');
      if (compact.includes(NEW)) { result[table] = 'already migrated'; continue; }
      if (!compact.includes(OLD)) { result[table] = 'unexpected definition; not changed'; continue; }

      const extras = all("SELECT sql FROM sqlite_master WHERE tbl_name=? AND type IN ('index','trigger') AND sql IS NOT NULL", table);
      const newSql = row.sql.replace(/\(\s*'single'\s*,\s*'multi'\s*,\s*'true_false'\s*\)/, NEW);
      exec('BEGIN');
      try {
        exec(newSql.replace(new RegExp(`CREATE TABLE (IF NOT EXISTS )?${table}\\b`), `CREATE TABLE ${table}__new`));
        exec(`INSERT INTO ${table}__new SELECT * FROM ${table}`);
        exec(`DROP TABLE ${table}`);
        exec(`ALTER TABLE ${table}__new RENAME TO ${table}`);
        extras.forEach((e) => exec(e.sql));
        exec('COMMIT');
        result[table] = 'migrated';
      } catch (err) {
        exec('ROLLBACK');
        throw err;
      }
    }
  } finally {
    exec('PRAGMA legacy_alter_table = OFF');
    exec('PRAGMA foreign_keys = ON');
  }
  return result;
}

if (require.main === module) {
  const file = process.argv[2] || path.join(__dirname, '..', 'db', 'sc200.db');
  const { db } = openSqlite(file);
  console.log(migrate(db));
}

module.exports = { migrate };
