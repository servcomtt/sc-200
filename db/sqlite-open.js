'use strict';

/**
 * Open SQLite with better-sqlite3 when available; fall back to Node's built-in
 * node:sqlite (Node 22+) when the native addon is missing (e.g. Windows without
 * VS C++ build tools).
 */
function openSqlite(dbPath) {
  try {
    const Database = require('better-sqlite3');
    const db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    return { db, engine: 'better-sqlite3' };
  } catch (err) {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(dbPath);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');
    return { db, engine: 'node:sqlite' };
  }
}

module.exports = { openSqlite };
