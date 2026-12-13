'use strict';

/**
 * Auth routes: register, login, me, settings, password change.
 */

const bcrypt = require('bcryptjs');
const { Router } = require('express');
const { validatePassword, validateEmail, securityLog, AccountLockout } = require('../middleware/security');
const { authRequired } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');
const { now, uuid, parseJson, jsonCol, issueToken, issueRefreshToken, verifyRefreshToken } = require('../utils/helpers');
const { validate } = require('../utils/validation');
const { RegisterBody, LoginBody, RefreshBody, ChangePasswordBody, UpdateSettingsBody } = require('../utils/validation');

const router = Router();

// Account lockout tracker (shared across requests)
const accountLockout = new AccountLockout({ maxAttempts: 5, lockoutMinutes: 15 });

/** POST /api/auth/register */
router.post('/register', validate(RegisterBody), asyncHandler(async (req, res) => {
  const { email, password, display_name } = req.body;

  // OWASP A07: Enforce strong password policy
  const pwCheck = validatePassword(password);
  if (!pwCheck.valid) {
    return res.status(400).json({ error: pwCheck.errors.join(' ') });
  }

  // OWASP A03: Sanitize display name length
  const safeName = display_name ? String(display_name).slice(0, 100) : null;

  const exists = await req.db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (exists) {
    // OWASP A07: Don't reveal whether email exists — use generic message
    securityLog('REGISTER_DUPLICATE', { email: email.toLowerCase(), ip: req.ip });
    return res.status(409).json({ error: 'Registration failed. Please try a different email.' });
  }

  // OWASP A02: Use higher bcrypt cost factor
  const hash = await bcrypt.hash(password, 12);
  const id   = uuid();
  await req.db.run(
    'INSERT INTO users (id, email, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [id, email.toLowerCase(), safeName, hash, 'student']
  );
  const user  = await req.db.get('SELECT id, email, display_name, role FROM users WHERE id = ?', [id]);
  securityLog('USER_REGISTERED', { userId: id, email: email.toLowerCase(), ip: req.ip });
  res.status(201).json({ token: issueToken(user), user });
}));

/** POST /api/auth/login */
router.post('/login', validate(LoginBody), asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required.' });

  const emailLower = email.toLowerCase();

  // OWASP A07: Check account lockout BEFORE querying DB
  if (accountLockout.isLocked(emailLower)) {
    securityLog('LOGIN_LOCKED', { email: emailLower, ip: req.ip });
    return res.status(429).json({ error: 'Account temporarily locked due to too many failed attempts. Try again later.' });
  }

  const user = await req.db.get('SELECT * FROM users WHERE email = ?', [emailLower]);

  // OWASP A07: Timing-safe — always hash-compare even if user not found
  const dummyHash = '$2a$12$LJ3m4ys3Lg7E0xEOEDr5g.0000000000000000000000000000000';
  const hashToCompare = user ? user.password_hash : dummyHash;
  const valid = await bcrypt.compare(password, hashToCompare);

  if (!user || !valid) {
    accountLockout.recordFailure(emailLower);
    securityLog('LOGIN_FAILED', { email: emailLower, ip: req.ip });
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  if (!user.is_active && user.is_active !== 1) {
    securityLog('LOGIN_DISABLED_ACCOUNT', { email: emailLower, ip: req.ip });
    return res.status(403).json({ error: 'Account disabled.' });
  }

  // Success — clear lockout counter
  accountLockout.reset(emailLower);

  await req.db.run('UPDATE users SET last_seen_at = ? WHERE id = ?', [now(), user.id]);
  securityLog('LOGIN_SUCCESS', { userId: user.id, email: emailLower, ip: req.ip });
  res.json({
    token: issueToken(user),
    refresh_token: issueRefreshToken(user),
    user: { id: user.id, email: user.email, display_name: user.display_name, role: user.role }
  });
}));

/** POST /api/auth/refresh — refresh an access token using a valid refresh token */
router.post('/refresh', validate(RefreshBody), asyncHandler(async (req, res) => {
  const { refresh_token } = req.body;
  try {
    const payload = verifyRefreshToken(refresh_token);
    const user = await req.db.get(
      'SELECT id, email, display_name, role FROM users WHERE id = ?',
      [payload.sub]
    );
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    res.json({
      token: issueToken(user),
      refresh_token: issueRefreshToken(user),
    });
  } catch (err) {
    securityLog('REFRESH_TOKEN_FAILED', { reason: err.message, ip: req.ip });
    return res.status(401).json({ error: 'Invalid or expired refresh token.' });
  }
}));

/** GET /api/auth/me */
router.get('/me', authRequired, asyncHandler(async (req, res) => {
  const user = await req.db.get(
    'SELECT id, email, display_name, role, avatar_url, settings_json, created_at, last_seen_at FROM users WHERE id = ?',
    [req.user.sub]
  );
  if (!user) return res.status(404).json({ error: 'User not found.' });
  user.settings_json = parseJson(user.settings_json, {});
  res.json(user);
}));

/** PATCH /api/auth/settings — save accessibility settings */
router.patch('/settings', authRequired, validate(UpdateSettingsBody), asyncHandler(async (req, res) => {
  const settings = req.body.settings || {};
  await req.db.run(
    'UPDATE users SET settings_json = ?, updated_at = ? WHERE id = ?',
    [jsonCol(settings, req.isPg), now(), req.user.sub]
  );
  res.json({ ok: true });
}));

/** PATCH /api/auth/password */
router.patch('/password', authRequired, validate(ChangePasswordBody), asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) return res.status(400).json({ error: 'Both passwords required.' });

  // OWASP A07: Enforce strong password policy on change
  const pwCheck = validatePassword(new_password);
  if (!pwCheck.valid) {
    return res.status(400).json({ error: pwCheck.errors.join(' ') });
  }

  const user = await req.db.get('SELECT password_hash FROM users WHERE id = ?', [req.user.sub]);
  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid) {
    securityLog('PASSWORD_CHANGE_FAILED', { userId: req.user.sub, ip: req.ip });
    return res.status(401).json({ error: 'Current password incorrect.' });
  }

  // OWASP A02: Use higher bcrypt cost factor
  const hash = await bcrypt.hash(new_password, 12);
  await req.db.run('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [hash, now(), req.user.sub]);
  securityLog('PASSWORD_CHANGED', { userId: req.user.sub, ip: req.ip });
  res.json({ ok: true });
}));

module.exports = router;
