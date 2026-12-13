'use strict';

/**
 * Integration Tests — Course Routes
 *
 * Tests: list courses, course detail with modules.
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createTestApp } = require('../test-app');
const { createTestUser, createTestCourse } = require('../fixtures');

describe('Course Routes', () => {
  let { app, db } = createTestApp();
  let server;
  let token;

  before(async () => {
    server = app.listen(0);
    const { user } = await createTestUser(db);
    token = (await createTestUser(db)).token;
  });

  after(() => {
    server.close();
  });

  describe('GET /api/courses', () => {
    it('should return empty list when not enrolled', async () => {
      const res = await request(app)
        .get('/api/courses')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      assert.ok(Array.isArray(res.body));
      assert.equal(res.body.length, 0);
    });

    it('should return enrolled courses', async () => {
      const { user, token: enrolledToken } = await createTestUser(db);
      await createTestCourse(db, user.id);

      const res = await request(app)
        .get('/api/courses')
        .set('Authorization', `Bearer ${enrolledToken}`)
        .expect(200);

      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 1);
    });

    it('should reject without token', async () => {
      await request(app)
        .get('/api/courses')
        .expect(401);
    });
  });

  describe('GET /api/courses/:slug', () => {
    it('should return course detail with modules', async () => {
      const { user, token: userToken } = await createTestUser(db);
      const testSlug = `course-detail-${Date.now()}`;
      await createTestCourse(db, user.id, { slug: testSlug });

      const res = await request(app)
        .get(`/api/courses/${testSlug}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      assert.equal(res.body.slug, testSlug);
      assert.ok(Array.isArray(res.body.modules));
      assert.ok(res.body.modules.length >= 1);
    });

    it('should reject if not enrolled', async () => {
      const { token: otherToken } = await createTestUser(db);
      const { token: enrolledToken } = await createTestUser(db);
      const notEnrolledToken = (await createTestUser(db)).token;
      const { course } = await createTestCourse(db, (await createTestUser(db)).user.id);

      await request(app)
        .get(`/api/courses/${course.slug}`)
        .set('Authorization', `Bearer ${notEnrolledToken}`)
        .expect(404);
    });

    it('should reject without token', async () => {
      await request(app)
        .get('/api/courses/nonexistent')
        .expect(401);
    });
  });
});
