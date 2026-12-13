'use strict';

/**
 * Integration Tests — Auth Routes
 *
 * Tests: register, login, me, settings, password change, account lockout.
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createTestApp } = require('../test-app');
const { createTestUser } = require('../fixtures');

describe('Auth Routes', () => {
  let { app, db } = createTestApp();
  let server;

  before(async () => {
    server = app.listen(0);
  });

  after(() => {
    server.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user and return a token', async () => {
      const uniqueEmail = `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: uniqueEmail, password: 'StrongPass1!', display_name: 'New User' })
        .expect(201);

      assert.ok(res.body.token);
      assert.equal(res.body.user.email, uniqueEmail);
      assert.equal(res.body.user.role, 'student');
    });

    it('should reject registration with weak password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: `weak-${Date.now()}@example.com`, password: 'weak' })
        .expect(400);

      assert.ok(res.body.error);
    });

    it('should reject registration with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'not-an-email', password: 'StrongPass1!' })
        .expect(400);

      assert.ok(res.body.error);
    });

    it('should reject duplicate registration', async () => {
      const dupEmail = `dup-${Date.now()}@example.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ email: dupEmail, password: 'StrongPass1!' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: dupEmail, password: 'StrongPass1!' })
        .expect(409);

      assert.ok(res.body.error);
    });

    it('should reject registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: `missing-${Date.now()}@example.com` })
        .expect(400);

      assert.ok(res.body.error);
    });
  });

  describe('POST /api/auth/login', () => {
    let loginEmail;

    before(async () => {
      // Register a user for login tests with unique email
      loginEmail = `login-${Date.now()}@example.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ email: loginEmail, password: 'TestPass123!', display_name: 'Login Test' });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginEmail, password: 'TestPass123!' })
        .expect(200);

      assert.ok(res.body.token);
      assert.equal(res.body.user.email, loginEmail);
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginEmail, password: 'WrongPass1!' })
        .expect(401);

      assert.ok(res.body.error);
    });

    it('should reject login with non-existent user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: `nouser-${Date.now()}@example.com`, password: 'StrongPass1!' })
        .expect(401);

      assert.ok(res.body.error);
    });

    it('should reject login with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginEmail })
        .expect(400);

      assert.ok(res.body.error);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return user profile with valid token', async () => {
      const { user, token } = await createTestUser(db);

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      assert.equal(res.body.id, user.id);
      assert.equal(res.body.email, user.email);
    });

    it('should reject without token', async () => {
      await request(app)
        .get('/api/auth/me')
        .expect(401);
    });

    it('should reject with invalid token', async () => {
      await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);
    });
  });

  describe('PATCH /api/auth/settings', () => {
    it('should save user settings', async () => {
      const { token } = await createTestUser(db);

      const res = await request(app)
        .patch('/api/auth/settings')
        .set('Authorization', `Bearer ${token}`)
        .send({ settings: { fontSize: 'large', theme: 'dark' } })
        .expect(200);

      assert.equal(res.body.ok, true);
    });

    it('should reject without token', async () => {
      await request(app)
        .patch('/api/auth/settings')
        .send({ settings: { theme: 'dark' } })
        .expect(401);
    });
  });

  describe('PATCH /api/auth/password', () => {
    let testEmail;

    it('should change password with correct current password', async () => {
      testEmail = `pwchange-${Date.now()}@example.com`;
      const { token, password } = await createTestUser(db, { email: testEmail });

      const res = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ current_password: password, new_password: 'NewStrongPass1!' })
        .expect(200);

      assert.equal(res.body.ok, true);

      // Verify new password works
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: testEmail, password: 'NewStrongPass1!' })
        .expect(200);
      assert.ok(loginRes.body.token);
    });

    it('should reject with wrong current password', async () => {
      const { token } = await createTestUser(db);

      const res = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ current_password: 'WrongPass1!', new_password: 'NewStrongPass1!' })
        .expect(401);

      assert.ok(res.body.error);
    });

    it('should reject with weak new password', async () => {
      const { token, password } = await createTestUser(db);

      const res = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ current_password: password, new_password: 'weak' })
        .expect(400);

      assert.ok(res.body.error);
    });
  });
});
