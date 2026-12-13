'use strict';

/**
 * Test App Factory
 *
 * Creates an Express app with an in-memory SQLite database for isolated
 * integration tests.  Each call returns a fresh app + database so tests
 * do not interfere with each other.
 */

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

// ── Database ──────────────────────────────────────────────────────────────────

function createInMemoryDb() {
  let sqlite;
  let engine;
  try {
    const Database = require('better-sqlite3');
    sqlite = new Database(':memory:');
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    engine = 'better-sqlite3';
  } catch {
    const { DatabaseSync } = require('node:sqlite');
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA journal_mode = WAL');
    sqlite.exec('PRAGMA foreign_keys = ON');
    engine = 'node:sqlite';
  }

  // Load schemas
  const schemaPath = path.join(__dirname, '..', 'db', 'schema.sqlite.sql');
  if (fs.existsSync(schemaPath)) {
    sqlite.exec(fs.readFileSync(schemaPath, 'utf8'));
  }
  const qbankSchemaPath = path.join(__dirname, '..', 'db', 'schema.qbank.sqlite.sql');
  if (fs.existsSync(qbankSchemaPath)) {
    sqlite.exec(fs.readFileSync(qbankSchemaPath, 'utf8'));
  }

  const db = {
    run: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).run(...params)),
    all: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).all(...params)),
    get: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).get(...params)),
    exec: (sql) => { sqlite.exec(sql); return Promise.resolve(); }
  };

  return { db, sqlite, engine };
}

// ── Security middleware (minimal for tests) ───────────────────────────────────

function requestContext() {
  const { randomUUID } = require('crypto');
  return (req, res, next) => {
    req.requestId = req.headers['x-request-id'] || randomUUID();
    res.set('X-Request-Id', req.requestId);
    next();
  };
}

// ── App Factory ───────────────────────────────────────────────────────────────

/**
 * Create a test-ready Express app.
 * @returns {{ app: import('express').Express, db: Object, sqlite: Object }}
 */
function createTestApp() {
  const { db, sqlite } = createInMemoryDb();

  const app = express();
  app.disable('x-powered-by');

  // Middleware
  app.use(requestContext());
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  // Attach db to every request
  app.use((req, res, next) => {
    req.db = db;
    req.isPg = false;
    next();
  });

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', ts: new Date().toISOString() });
  });

  // Mount route modules
  const routesDir = path.join(__dirname, '..', 'routes');
  app.use('/api/auth', require(path.join(routesDir, 'auth')));
  app.use('/api/courses', require(path.join(routesDir, 'courses')));
  app.use('/api/progress', require(path.join(routesDir, 'progress')));
  app.use('/api/labs', require(path.join(routesDir, 'labs')));
  app.use('/api/quiz', require(path.join(routesDir, 'quizzes')));
  app.use('/api/certificates', require(path.join(routesDir, 'certificates')));
  app.use('/api/admin', require(path.join(routesDir, 'admin')));
  app.use('/api/admin/question-imports', require(path.join(routesDir, 'question-imports')));
  app.use('/api/admin/question-bank', require(path.join(routesDir, 'question-bank')));

  // Error handler
  const { errorHandler } = require(path.join(__dirname, '..', 'utils', 'errors'));
  app.use(errorHandler);

  return { app, db, sqlite };
}

module.exports = { createTestApp, createInMemoryDb };
