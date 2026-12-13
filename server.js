/**
 * SC-200 Study Buddy — API Server Entry Point
 *
 * This file is a thin entry point that starts the HTTP server.
 * All Express configuration, middleware, and routes live in app.js.
 *
 * Usage:
 *   node server.js           # starts on PORT (default 3001)
 *
 * Environment variables (all optional):
 *   PORT           HTTP port (default 3001)
 *   DATABASE_URL   postgres://user:pass@host/db  (omit = SQLite)
 *   DB_PATH        Path to SQLite file (default ./db/sc200.db)
 *   JWT_SECRET     Signing secret (default: insecure dev value — CHANGE IN PROD)
 *   CORS_ORIGIN    Allowed origin (default http://localhost:3000)
 *   CERT_PREFIX    Certificate number prefix (default SC200)
 */

'use strict';

const app = require('./app');
const config = require('./utils/config');

// Only auto-listen when run directly (not when required by tests)
if (require.main === module) {
  app.listen(config.PORT, () => {
    console.log(`SC-200 Study Buddy API running on http://localhost:${config.PORT}`);
    const dbLabel = process.env.DATABASE_URL
      ? process.env.DATABASE_URL
      : (process.env.DB_PATH || './db/sc200.db');
    console.log(`  Database : ${dbLabel}`);
    console.log(`  CORS     : ${config.CORS_ORIGIN}`);
  });
}

module.exports = app; // for testing
