'use strict';

/**
 * SC-200 Study Buddy — Express App Configuration
 *
 * This file creates and configures the Express application with all middleware
 * and routes.  The server.js entry point simply requires this module and calls
 * app.listen().
 *
 * Database and config are attached to the request object via middleware so that
 * route modules can access them as req.db and req.isPg without importing globals.
 */

const path = require('path');
const fs = require('fs');
const cors = require('cors');
const compression = require('compression');
const express = require('express');

// ── OWASP Security Middleware ────────────────────────────────────────────────
const {
  RateLimiter, securityHeaders, inputSanitizer, bodySizeLimit,
  securityLog, requestContext, createCorsOriginHandler,
  isProduction,
  warnOnInsecureConfig,
  csrfHeaderCheck,
} = require('./middleware/security');

// ── Config ────────────────────────────────────────────────────────────────────
const config = require('./utils/config');
const { errorHandler } = require('./utils/errors');

// ── Database abstraction ──────────────────────────────────────────────────────

let db;
const IS_PG = !!process.env.DATABASE_URL;

// PostgreSQL uses $1,$2,... placeholders; SQLite uses ?.
// normalizeSql() converts ? → $N when targeting PostgreSQL.
function normalizeSql(sql) {
  if (!IS_PG) return sql;
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

if (IS_PG) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = {
    run: (sql, params = []) => pool.query(normalizeSql(sql), params),
    all: async (sql, params = []) => { const r = await pool.query(normalizeSql(sql), params); return r.rows; },
    get: async (sql, params = []) => { const r = await pool.query(normalizeSql(sql), params); return r.rows[0]; },
    exec: (sql) => pool.query(sql)
  };
} else {
  const { openSqlite } = require('./db/sqlite-open');
  const dbPath = process.env.DB_PATH || path.join(__dirname, 'db', 'sc200.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const { db: sqlite, engine } = openSqlite(dbPath);
  if (engine === 'node:sqlite') {
    console.warn('[WARN] better-sqlite3 unavailable; using node:sqlite (built-in).');
  }
  db = {
    run: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).run(...params)),
    all: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).all(...params)),
    get: (sql, params = []) => Promise.resolve(sqlite.prepare(sql).get(...params)),
    exec: (sql) => { sqlite.exec(sql); return Promise.resolve(); }
  };

  // Bootstrap schema if db is empty
  const schemaPath = path.join(__dirname, 'db', 'schema.sqlite.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    sqlite.exec(schemaSQL);
  }
  // Bootstrap question bank schema
  const qbankSchemaPath = path.join(__dirname, 'db', 'schema.qbank.sqlite.sql');
  if (fs.existsSync(qbankSchemaPath)) {
    const qbankSQL = fs.readFileSync(qbankSchemaPath, 'utf8');
    sqlite.exec(qbankSQL);
  }
}

// ── Warn on insecure defaults ─────────────────────────────────────────────────

warnOnInsecureConfig('lms', [
  { name: 'JWT_SECRET', value: config.JWT_SECRET, disallowedValues: ['dev-secret-CHANGE-IN-PRODUCTION'] },
  { name: 'WEBHOOK_SECRET', value: config.WEBHOOK_SECRET, disallowedValues: ['dev-webhook-secret-CHANGE-ME'] },
  { name: 'LMS_API_KEY', value: config.LMS_API_KEY, disallowedValues: ['dev-lms-api-key-CHANGE-ME'] },
  { name: 'REFRESH_TOKEN_SECRET', value: process.env.REFRESH_TOKEN_SECRET || config.JWT_SECRET,
    disallowedValues: ['dev-secret-CHANGE-IN-PRODUCTION'] },
]);

if (config.JWT_SECRET === 'dev-secret-CHANGE-IN-PRODUCTION') {
  if (isProduction()) { console.error('[FATAL] JWT_SECRET must be set in production.'); process.exit(1); }
  console.warn('[WARN] Using default JWT_SECRET. Set JWT_SECRET env var before production use.');
}
if (config.WEBHOOK_SECRET === 'dev-webhook-secret-CHANGE-ME') {
  if (isProduction()) { console.error('[FATAL] WEBHOOK_SECRET must be set in production.'); process.exit(1); }
  console.warn('[WARN] Using default WEBHOOK_SECRET. Set WEBHOOK_SECRET env var before production use.');
}

// ── Express app ───────────────────────────────────────────────────────────────

const app = express();

// ── OWASP A05: Security Misconfiguration — disable fingerprinting ────────────
app.disable('x-powered-by');
const TRUST_PROXY = process.env.TRUST_PROXY || '';
if (TRUST_PROXY) {
  app.set('trust proxy', /^\d+$/.test(TRUST_PROXY) ? parseInt(TRUST_PROXY, 10) : TRUST_PROXY);
} else {
  app.set('trust proxy', false);
}

// ── Response Compression ─────────────────────────────────────────────────────
// Compresses JSON responses, typically reducing payload size by 70-90%
app.use(compression({ level: 6, threshold: 1024 }));

// ── Request Timing Middleware ────────────────────────────────────────────────
// Adds X-Response-Time header to every response for performance monitoring
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  // Set the header just before headers are flushed (setting it on 'finish' throws ERR_HTTP_HEADERS_SENT).
  const origWriteHead = res.writeHead;
  res.writeHead = function (...args) {
    if (!res.headersSent) {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      res.setHeader('X-Response-Time', `${ms.toFixed(2)}ms`);
    }
    return origWriteHead.apply(this, args);
  };
  res.on('finish', () => {
    const diff = process.hrtime.bigint() - start;
    const ms = Number(diff) / 1e6; // convert nanoseconds to milliseconds
    // Log slow requests (>500ms) in development
    if (ms > 500 && !isProduction()) {
      console.warn(`[SLOW] ${req.method} ${req.originalUrl} — ${ms.toFixed(2)}ms`);
    }
  });
  next();
});

// Request correlation (supports inbound X-Request-ID from gateways / Next.js)
app.use(requestContext());

// ── OWASP A02: Security Headers ─────────────────────────────────────────
app.use(securityHeaders());

// ── OWASP A04: Rate Limiting — general API ──────────────────────────────────
const globalLimiter = new RateLimiter({ windowMs: 60000, maxRequests: 100, message: 'Too many requests. Please slow down.' });
app.use('/api/', globalLimiter.middleware());

// ── OWASP A07: Strict rate limit on auth endpoints ──────────────────────────
const authLimiter = new RateLimiter({ windowMs: 900000, maxRequests: 15, message: 'Too many auth attempts. Try again in 15 minutes.' });
app.use('/api/auth/login', authLimiter.middleware());
app.use('/api/auth/register', authLimiter.middleware());
app.use('/api/auth/refresh', authLimiter.middleware());

// ── OWASP A01: CORS — strict origin ────────────────────────────────────────
app.use(cors({
  origin: createCorsOriginHandler(config.CORS_ORIGIN),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token', 'X-Request-Id'],
  maxAge: 600,
}));

// ── OWASP A08: CSRF protection header check ─────────────────────────────────
app.use('/api/', csrfHeaderCheck());

// ── OWASP A04: Body size limit (1 MB) ──────────────────────────────────────
app.use(bodySizeLimit(1 * 1024 * 1024));
app.use(express.json({ limit: '1mb' }));

// ── OWASP A03: Input sanitization ───────────────────────────────────────────
app.use(inputSanitizer());

// ── Database query logging (development only) ────────────────────────────────
const DEV_MODE = !isProduction();
const originalDbRun = db.run.bind(db);
const originalDbAll = db.all.bind(db);
const originalDbGet = db.get.bind(db);

if (DEV_MODE) {
  db.run = async function(sql, params = []) {
    const start = process.hrtime.bigint();
    const result = await originalDbRun(sql, params);
    const diff = Number(process.hrtime.bigint() - start) / 1e6;
    if (diff > 100) {
      console.warn(`[DB-SLOW] ${diff.toFixed(2)}ms — ${sql.substring(0, 100)}...`);
    }
    return result;
  };
  db.all = async function(sql, params = []) {
    const start = process.hrtime.bigint();
    const result = await originalDbAll(sql, params);
    const diff = Number(process.hrtime.bigint() - start) / 1e6;
    if (diff > 100) {
      console.warn(`[DB-SLOW] ${diff.toFixed(2)}ms — ${sql.substring(0, 100)}...`);
    }
    return result;
  };
  db.get = async function(sql, params = []) {
    const start = process.hrtime.bigint();
    const result = await originalDbGet(sql, params);
    const diff = Number(process.hrtime.bigint() - start) / 1e6;
    if (diff > 100) {
      console.warn(`[DB-SLOW] ${diff.toFixed(2)}ms — ${sql.substring(0, 100)}...`);
    }
    return result;
  };
  console.log('[DB] Query logging enabled (slow threshold: 100ms)');
}

// ── Attach db and isPg to every request ──────────────────────────────────────
app.use((req, res, next) => {
  req.db = db;
  req.isPg = IS_PG;
  next();
});

// ── Static files with Cache-Control headers ──────────────────────────────────
// Cache static assets for 1 hour; index.html gets no-cache to force reload
const staticCacheOptions = {
  dotfiles: 'deny',
  setHeaders: (res, filePath) => {
    // Cache HTML files for 0 (no-cache), JS/CSS/images for 1 hour
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600, immutable');
    }
  },
};

app.use('/notebooks', express.static(config.NOTEBOOKS_DIR, {
  dotfiles: 'deny',
  index: false,
  setHeaders: (res, filePath) => {
    res.setHeader('Cache-Control', 'public, max-age=3600, immutable');
  },
}));
app.use(express.static(config.STUDY_SPA_DIR, staticCacheOptions));

// ── Health check with dependency and performance status ──────────────────────
app.get('/health', async (_req, res) => {
  const status = { status: 'ok', ts: new Date().toISOString() };
  const deps = {};

  // Database check
  try {
    await db.run('SELECT 1');
    deps.database = { status: 'ok', type: IS_PG ? 'postgresql' : 'sqlite' };
  } catch (err) {
    deps.database = { status: 'error', message: err.message };
    status.status = 'degraded';
  }

  // Docker socket check (for lab orchestrator)
  try {
    const fsLocal = require('fs');
    if (fsLocal.existsSync('/var/run/docker.sock')) {
      deps.docker = { status: 'ok' };
    } else {
      deps.docker = { status: 'unavailable', hint: 'Docker socket not mounted — labs will not work' };
    }
  } catch {
    deps.docker = { status: 'unavailable' };
  }

  // Cache status
  try {
    const { getCache } = require('./utils/cache');
    const cache = getCache();
    deps.cache = { status: 'ok', ...cache.stats };
  } catch (err) {
    deps.cache = { status: 'error', message: err.message };
  }

  // Memory usage
  const mem = process.memoryUsage();
  status.performance = {
    uptime: process.uptime(),
    memory: {
      rss: `${(mem.rss / 1024 / 1024).toFixed(1)}MB`,
      heapUsed: `${(mem.heapUsed / 1024 / 1024).toFixed(1)}MB`,
      heapTotal: `${(mem.heapTotal / 1024 / 1024).toFixed(1)}MB`,
    },
  };

  status.dependencies = deps;
  res.json(status);
});

// ── Mount route modules ──────────────────────────────────────────────────────

// Proxy routes (no auth, must be before /api/ prefix routes)
const proxyRouter = require('./routes/proxy');
app.use(proxyRouter);

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/labs', require('./routes/labs'));
app.use('/api/quiz', require('./routes/quizzes'));
app.use('/api/certificates', require('./routes/certificates'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/admin/question-imports', require('./routes/question-imports'));
app.use('/api/admin/question-bank', require('./routes/question-bank'));

// Webhook routes (lab completion callback from orchestrator)
const webhookRouter = require('./routes/webhook');
app.use(webhookRouter);

// ── Error handler — MUST be last ──────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
