'use strict';

/**
 * Shared configuration values for the LMS server.
 * Centralized here so all route modules reference the same values.
 */

const path = require('path');

const PORT           = parseInt(process.env.PORT || '3001', 10);
const JWT_SECRET     = process.env.JWT_SECRET     || 'dev-secret-CHANGE-IN-PRODUCTION';
const CORS_ORIGIN    = process.env.CORS_ORIGIN    || 'http://localhost:3000';
const CERT_PREFIX    = process.env.CERT_PREFIX    || 'SC200';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'dev-webhook-secret-CHANGE-ME';
const IMPORTER_URL   = (process.env.IMPORTER_URL   || 'http://localhost:3003').replace(/\/$/, '');
const LMS_API_KEY    = process.env.LMS_API_KEY     || '';
const QIMPORT_DIR    = process.env.QIMPORT_DIR     || path.join(__dirname, '..', 'uploads', 'question-imports');
const CONTENT_DIR    = path.join(__dirname, '..', 'content');
const STUDY_SPA_DIR  = path.join(CONTENT_DIR, 'study-spa');
const NOTEBOOKS_DIR  = path.join(CONTENT_DIR, 'notebooks');

/** Ollama HTTP API base URL */
const OLLAMA_INTERNAL_BASE = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');

/** Redis connection URL (optional, for caching and rate limiting) */
const REDIS_URL           = process.env.REDIS_URL || '';

/** Microsoft Foundry / Azure OpenAI configuration */
const FOUNDRY_ENDPOINT    = (process.env.FOUNDRY_ENDPOINT || '').replace(/\/$/, '');
const FOUNDRY_API_KEY     = process.env.FOUNDRY_API_KEY || '';
const FOUNDRY_DEPLOYMENT  = process.env.FOUNDRY_DEPLOYMENT || 'gpt-4o-mini';
const FOUNDRY_API_VERSION = process.env.FOUNDRY_API_VERSION || '2024-10-21';
const FOUNDRY_CHAT_URL    = process.env.FOUNDRY_CHAT_URL ||
  (FOUNDRY_ENDPOINT
    ? `${FOUNDRY_ENDPOINT}/openai/deployments/${FOUNDRY_DEPLOYMENT}/chat/completions?api-version=${FOUNDRY_API_VERSION}`
    : '');
const FOUNDRY_CONFIGURED  = !!(FOUNDRY_CHAT_URL && FOUNDRY_API_KEY);
const FOUNDRY_NOT_CONFIGURED = {
  error: 'Microsoft Foundry is not configured',
  hint: 'Set FOUNDRY_ENDPOINT, FOUNDRY_API_KEY, and FOUNDRY_DEPLOYMENT in .env (see .env.example), then restart the server.',
};

module.exports = {
  PORT,
  JWT_SECRET,
  CORS_ORIGIN,
  CERT_PREFIX,
  WEBHOOK_SECRET,
  IMPORTER_URL,
  LMS_API_KEY,
  QIMPORT_DIR,
  CONTENT_DIR,
  STUDY_SPA_DIR,
  NOTEBOOKS_DIR,
  OLLAMA_INTERNAL_BASE,
  REDIS_URL,
  FOUNDRY_ENDPOINT,
  FOUNDRY_API_KEY,
  FOUNDRY_DEPLOYMENT,
  FOUNDRY_API_VERSION,
  FOUNDRY_CHAT_URL,
  FOUNDRY_CONFIGURED,
  FOUNDRY_NOT_CONFIGURED,
};
