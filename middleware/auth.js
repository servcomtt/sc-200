'use strict';

/**
 * Authentication middleware for protecting API routes.
 */

const jwt = require('jsonwebtoken');
const { securityLog } = require('../middleware/security');
const config = require('../utils/config');

/**
 * Require a valid JWT on the request.  Sets `req.user` to the decoded payload.
 * Returns 401 if the token is missing or invalid.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }
  try {
    req.user = jwt.verify(header.slice(7), config.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'sc200-api',
      audience: 'sc200-app',
    });
    next();
  } catch (err) {
    securityLog('AUTH_FAILURE', { path: req.path, reason: err.message, ip: req.ip });
    res.status(401).json({ error: 'Token expired or invalid.' });
  }
}

/**
 * Require admin role.  First verifies JWT via `authRequired`, then checks role.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function adminRequired(req, res, next) {
  authRequired(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin role required.' });
    }
    next();
  });
}

module.exports = { authRequired, adminRequired };
