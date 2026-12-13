'use strict';

/**
 * Database helper utilities shared across route modules.
 */

const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('./config');

/** Separate secret for refresh tokens — defaults to JWT_SECRET if not set */
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || config.JWT_SECRET;
/** Refresh token lifetime */
const REFRESH_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRY || '7d';

/**
 * Return the current ISO timestamp.
 * @returns {string} ISO 8601 timestamp
 */
function now() {
  return new Date().toISOString();
}

/**
 * Generate a new UUID v4.
 * @returns {string} UUID string
 */
function uuid() {
  return uuidv4();
}

/**
 * Parse a JSON column value (SQLite stores JSON as TEXT).
 * @param {*} val - Database value
 * @param {*} fallback - Default if parsing fails
 * @returns {*} Parsed object or fallback
 */
function parseJson(val, fallback = null) {
  if (val == null) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
}

/**
 * Serialize a value for a JSON column.
 * PostgreSQL receives the raw value; SQLite receives JSON.stringify().
 * @param {*} val - Value to serialize
 * @param {boolean} isPg - Whether the database is PostgreSQL
 * @returns {*} Serialized value
 */
function jsonCol(val, isPg = false) {
  if (val == null) return null;
  return isPg ? val : JSON.stringify(val);
}

/**
 * Issue a JWT token for the given user.
 * @param {Object} user - User object with id, email, role
 * @returns {string} JWT token string
 */
function issueToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.JWT_SECRET,
    {
      expiresIn: '4h',
      issuer: 'sc200-api',
      audience: 'sc200-app',
    }
  );
}

/**
 * Issue a JWT refresh token for the given user.
 * Refresh tokens have a longer lifetime and are used to obtain new access tokens.
 * @param {Object} user - User object with id, email, role
 * @returns {string} JWT refresh token string
 */
function issueRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: 'refresh' },
    REFRESH_SECRET,
    {
      expiresIn: REFRESH_EXPIRES_IN,
      issuer: 'sc200-api',
      audience: 'sc200-app',
      jwtid: uuidv4(),
    }
  );
}

/**
 * Verify a refresh token and return the decoded payload.
 * @param {string} token - JWT refresh token string
 * @returns {Object} Decoded payload
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET, {
    algorithms: ['HS256'],
    issuer: 'sc200-api',
    audience: 'sc200-app',
  });
}

module.exports = { now, uuid, parseJson, jsonCol, issueToken, issueRefreshToken, verifyRefreshToken };
