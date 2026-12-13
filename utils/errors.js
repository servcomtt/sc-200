'use strict';

const { v4: uuidv4 } = require('uuid');
const { securityLog } = require('../middleware/security');

/**
 * Wraps an async route handler so that rejected promises are forwarded
 * to Express's error handler via next(err).
 *
 * @param {Function} fn - Async route handler (req, res, next) => Promise<void>
 * @returns {Function} Express middleware function
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Express error handler middleware — must be registered AFTER all routes.
 * Logs the full error server-side and returns a sanitized message to the client.
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
function errorHandler(err, req, res, _next) {
  const requestId = req.requestId || uuidv4();
  // OWASP A09: Log full error server-side
  securityLog('SERVER_ERROR', {
    path: req.path,
    method: req.method,
    status: err.status || 500,
    message: err.message,
    ip: req.ip,
    requestId,
  });
  console.error('[ERROR]', requestId, err.message);

  // OWASP A05: Never leak stack traces or internal details to client
  const status = err.status || 500;
  const clientMessage = status >= 500
    ? 'Internal server error.'   // Generic message for 5xx
    : (err.message || 'Request failed.');
  res.status(status).json({ error: clientMessage, requestId });
}

module.exports = { asyncHandler, errorHandler };
