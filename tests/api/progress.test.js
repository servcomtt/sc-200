'use strict';

/**
 * Integration Tests — Progress Routes
 *
 * Tests: save progress, retrieve progress, mark complete.
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createTestApp } = require('../test-app');
const { createTestUser, createTestCourse } = require('../fixtures');

describe('Progress Routes', () => {
  let { app, db } = createTestApp();
  let server;
  let token;
  let courseSlug;
  let moduleId;

  before(async () => {
    server = app.listen(0);
    const { user, token: t } = await createTestUser(db);
    token = t;
    const { course, modules } = await createTestCourse(db, user.id);
    courseSlug = course.slug;
    moduleId = modules[0].id;
  });

  after(() => {
    server.close();
  });

  describe('GET /api/progress/:courseSlug', () => {
    it('should return empty progress for new enrollment', async () => {
      const res = await request(app)
        .get(`/api/progress/${courseSlug}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      assert.ok(res.body);
    });

    it('should return progress after saving', async () => {
      // Save progress first
      await request(app)
        .put(`/api/progress/${courseSlug}/ch1`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          progress_pct: 50,
          active_tab: 1,
          topics_seen: [0, 1],
          topic_current: 2,
          flashcard_index: 3,
          quiz_index: 0,
          quiz_score: null,
          quiz_correct: 0,
          quiz_attempted: 0,
          notes_text: 'Test notes',
          is_complete: false,
        })
        .expect(200);

      const res = await request(app)
        .get(`/api/progress/${courseSlug}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      assert.ok(res.body.ch1);
      assert.equal(res.body.ch1.progress_pct, 50);
      assert.equal(res.body.ch1.notes_text, 'Test notes');
    });

    it('should reject without token', async () => {
      await request(app)
        .get(`/api/progress/${courseSlug}`)
        .expect(401);
    });

    it('should return 404 for non-existent course', async () => {
      await request(app)
        .get('/api/progress/nonexistent-course')
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });
  });

  describe('PUT /api/progress/:courseSlug/:moduleSlug', () => {
    it('should save module progress', async () => {
      const res = await request(app)
        .put(`/api/progress/${courseSlug}/ch2`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          progress_pct: 75,
          active_tab: 2,
          topics_seen: [0, 1, 2],
          topic_current: 3,
          flashcard_index: 5,
          quiz_index: 1,
          quiz_score: 85.5,
          quiz_correct: 8,
          quiz_attempted: 10,
          notes_text: 'More notes',
          is_complete: false,
        })
        .expect(200);

      assert.equal(res.body.ok, true);
    });

    it('should update existing progress', async () => {
      const res = await request(app)
        .put(`/api/progress/${courseSlug}/ch1`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          progress_pct: 100,
        })
        .expect(200);

      assert.equal(res.body.ok, true);

      // Verify updated
      const getRes = await request(app)
        .get(`/api/progress/${courseSlug}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      assert.equal(getRes.body.ch1.progress_pct, 100);
    });

    it('should reject without token', async () => {
      await request(app)
        .put(`/api/progress/${courseSlug}/ch1`)
        .send({ progress_pct: 50 })
        .expect(401);
    });
  });

  describe('POST /api/progress/:courseSlug/:moduleSlug/complete', () => {
    it('should mark module as complete', async () => {
      const res = await request(app)
        .post(`/api/progress/${courseSlug}/ch3/complete`)
        .set('Authorization', `Bearer ${token}`)
        .send({})
        .expect(200);

      assert.equal(res.body.ok, true);
    });

    it('should reject without token', async () => {
      await request(app)
        .post(`/api/progress/${courseSlug}/ch3/complete`)
        .send({})
        .expect(401);
    });
  });
});
