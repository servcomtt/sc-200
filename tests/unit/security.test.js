'use strict';

/**
 * Unit Tests — Security Utilities
 *
 * Tests: validatePassword, validateEmail, RateLimiter, AccountLockout,
 *        input sanitization, CSRF check, secretsEqual.
 */

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');

const {
  validatePassword,
  validateEmail,
  RateLimiter,
  AccountLockout,
  inputSanitizer,
  csrfHeaderCheck,
  secretsEqual,
  PASSWORD_POLICY,
} = require('../../middleware/security');

describe('Security Utilities', () => {

  // ── Password Validation ─────────────────────────────────────────────────

  describe('validatePassword', () => {
    it('should accept a strong password', () => {
      const result = validatePassword('MyStr0ng!Pass');
      assert.equal(result.valid, true);
      assert.equal(result.errors.length, 0);
    });

    it('should reject password that is too short', () => {
      const result = validatePassword('Sh0rt!');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('at least')));
    });

    it('should reject password without uppercase', () => {
      const result = validatePassword('mystr0ng!pass');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('uppercase')));
    });

    it('should reject password without lowercase', () => {
      const result = validatePassword('MYSTR0NG!PASS');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('lowercase')));
    });

    it('should reject password without digit', () => {
      const result = validatePassword('MyStrong!Pass');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('digit')));
    });

    it('should reject password without special character', () => {
      const result = validatePassword('MyStr0ngPass');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('special')));
    });

    it('should reject common weak passwords', () => {
      const result = validatePassword('Password1!');
      assert.equal(result.valid, false);
      assert.ok(result.errors.some(e => e.includes('commonly-used')));
    });

    it('should reject empty password', () => {
      const result = validatePassword('');
      assert.equal(result.valid, false);
    });

    it('should reject null password', () => {
      const result = validatePassword(null);
      assert.equal(result.valid, false);
    });

    it('should enforce minimum length from policy', () => {
      assert.ok(PASSWORD_POLICY.minLength >= 8);
    });
  });

  // ── Email Validation ────────────────────────────────────────────────────

  describe('validateEmail', () => {
    it('should accept valid emails', () => {
      assert.equal(validateEmail('user@example.com'), true);
      assert.equal(validateEmail('user.name+tag@example.co.uk'), true);
      assert.equal(validateEmail('a@b.cd'), true);
    });

    it('should reject invalid emails', () => {
      assert.equal(validateEmail('not-an-email'), false);
      assert.equal(validateEmail('user@'), false);
      assert.equal(validateEmail('@example.com'), false);
      assert.equal(validateEmail('user @example.com'), false);
      assert.equal(validateEmail(''), false);
      assert.equal(validateEmail(null), false);
      assert.equal(validateEmail(undefined), false);
    });

    it('should reject emails that are too long', () => {
      const longEmail = 'a'.repeat(250) + '@example.com';
      assert.equal(validateEmail(longEmail), false);
    });
  });

  // ── Rate Limiter ────────────────────────────────────────────────────────

  describe('RateLimiter', () => {
    let limiter;

    before(() => {
      limiter = new RateLimiter({ windowMs: 60000, maxRequests: 3, message: 'Rate limited' });
    });

    it('should allow requests within the limit', () => {
      const req1 = { ip: '1.2.3.4' };
      const res1 = {
        set: () => {},
        status: function () { return this; },
        json: () => {},
      };
      let called = false;
      const middleware = limiter.middleware();
      middleware(req1, res1, () => { called = true; });
      assert.equal(called, true);
    });

    it('should block requests after the limit', () => {
      const req = { ip: '5.6.7.8' };
      let blocked = false;
      const middleware = limiter.middleware();

      // Make 3 requests (within limit)
      for (let i = 0; i < 3; i++) {
        const res = {
          set: () => {},
          status: function () { return this; },
          json: () => {},
        };
        middleware(req, res, () => {});
      }

      // 4th request should be blocked
      const res4 = {
        set: () => {},
        status: function (code) {
          if (code === 429) blocked = true;
          return this;
        },
        json: () => {},
      };
      middleware(req, res4, () => {});
      assert.equal(blocked, true);
    });
  });

  // ── Account Lockout ─────────────────────────────────────────────────────

  describe('AccountLockout', () => {
    let lockout;

    before(() => {
      lockout = new AccountLockout({ maxAttempts: 3, lockoutMinutes: 15 });
    });

    it('should not be locked initially', () => {
      assert.equal(lockout.isLocked('user1'), false);
    });

    it('should record failures', () => {
      lockout.recordFailure('user1');
      lockout.recordFailure('user1');
      assert.equal(lockout.isLocked('user1'), false);
    });

    it('should lock after max attempts', () => {
      lockout.recordFailure('user1');
      assert.equal(lockout.isLocked('user1'), true);
    });

    it('should not lock different users', () => {
      assert.equal(lockout.isLocked('user2'), false);
    });

    it('should reset lockout', () => {
      lockout.reset('user1');
      assert.equal(lockout.isLocked('user1'), false);
    });
  });

  // ── Input Sanitization ──────────────────────────────────────────────────

  describe('inputSanitizer', () => {
    it('should remove prototype pollution keys', () => {
      const sanitizer = inputSanitizer();
      const req = {
        body: { name: 'test', __proto__: { polluted: true }, constructor: { fake: true } },
        query: {},
      };
      const res = {};
      sanitizer(req, res, () => {});
      // The sanitizer creates a new object without __proto__, constructor, prototype keys
      assert.equal(req.body.name, 'test');
      assert.equal(Object.prototype.hasOwnProperty.call(req.body, '__proto__'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(req.body, 'constructor'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(req.body, 'prototype'), false);
    });

    it('should pass through normal strings', () => {
      const sanitizer = inputSanitizer();
      const req = { body: 'plain text', query: {} };
      const res = {};
      sanitizer(req, res, () => {});
      assert.equal(req.body, 'plain text');
    });

    it('should sanitize nested objects', () => {
      const sanitizer = inputSanitizer();
      const req = {
        body: { nested: { __proto__: 'bad', value: 'good' } },
        query: {},
      };
      const res = {};
      sanitizer(req, res, () => {});
      assert.equal(Object.prototype.hasOwnProperty.call(req.body.nested, '__proto__'), false);
      assert.equal(req.body.nested.value, 'good');
    });
  });

  // ── CSRF Header Check ───────────────────────────────────────────────────

  describe('csrfHeaderCheck', () => {
    it('should allow GET requests without CSRF header', () => {
      const check = csrfHeaderCheck();
      const req = { method: 'GET', headers: {} };
      const res = { status: () => ({ json: () => {} }) };
      let passed = false;
      check(req, res, () => { passed = true; });
      assert.equal(passed, true);
    });

    it('should allow POST with JSON content type', () => {
      const check = csrfHeaderCheck();
      const req = {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
      };
      const res = { status: () => ({ json: () => {} }) };
      let passed = false;
      check(req, res, () => { passed = true; });
      assert.equal(passed, true);
    });

    it('should allow POST with X-Requested-With header', () => {
      const check = csrfHeaderCheck();
      const req = {
        method: 'POST',
        headers: { 'x-requested-with': 'XMLHttpRequest' },
      };
      const res = { status: () => ({ json: () => {} }) };
      let passed = false;
      check(req, res, () => { passed = true; });
      assert.equal(passed, true);
    });

    it('should block POST without CSRF header or JSON content type', () => {
      const check = csrfHeaderCheck();
      const req = {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
      };
      let blockedCode = null;
      const res = {
        status: function (code) {
          blockedCode = code;
          return { json: () => {} };
        },
      };
      check(req, res, () => {});
      assert.equal(blockedCode, 403);
    });
  });

  // ── Secrets Equal ───────────────────────────────────────────────────────

  describe('secretsEqual', () => {
    it('should return true for equal strings', () => {
      assert.equal(secretsEqual('secret', 'secret'), true);
    });

    it('should return false for different strings', () => {
      assert.equal(secretsEqual('secret', 'different'), false);
    });

    it('should return false for different lengths', () => {
      assert.equal(secretsEqual('short', 'longer'), false);
    });

    it('should return false for empty strings', () => {
      assert.equal(secretsEqual('', 'secret'), false);
      assert.equal(secretsEqual('secret', ''), false);
    });

    it('should return false for null values', () => {
      assert.equal(secretsEqual(null, 'secret'), false);
      assert.equal(secretsEqual('secret', null), false);
    });
  });
});
