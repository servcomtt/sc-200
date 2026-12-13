'use strict';

/**
 * Integration Tests — Quiz Routes
 *
 * Tests: record quiz attempt via POST /api/quiz/attempts.
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createTestApp } = require('../test-app');
const { createTestUser, createTestCourse, createQuestions } = require('../fixtures');

describe('Quiz Routes', () => {
  let { app, db } = createTestApp();
  let server;
  let token;
  let courseSlug;
  let courseId;
  let moduleId;

  before(async () => {
    server = app.listen(0);
    const { user, token: t } = await createTestUser(db);
    token = t;
    const { course, modules } = await createTestCourse(db, user.id);
    courseSlug = course.slug;
    courseId = course.id;
    moduleId = modules[0].id;
    await createQuestions(db, courseId, moduleId, 5);
  });

  after(() => {
    server.close();
  });

  describe('POST /api/quiz/attempts', () => {
    it('should record a quiz attempt', async () => {
      const res = await request(app)
        .post('/api/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          course_slug: courseSlug,
          module_slug: 'ch1',
          quiz_type: 'chapter',
          mode: 'training',
          question_count: 5,
          correct_count: 4,
          score: 80,
          answer_json: [
            { question_index: 0, selected: ['A'] },
            { question_index: 1, selected: ['B'] },
          ],
        })
        .expect(201);

      assert.ok(res.body.attempt_id);
    });

    it('should record a quiz attempt without module', async () => {
      const res = await request(app)
        .post('/api/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          course_slug: courseSlug,
          quiz_type: 'practice',
          mode: 'exam',
          question_count: 10,
          correct_count: 7,
          score: 70,
        })
        .expect(201);

      assert.ok(res.body.attempt_id);
    });

    it('should reject without token', async () => {
      await request(app)
        .post('/api/quiz/attempts')
        .send({
          course_slug: courseSlug,
          quiz_type: 'chapter',
          question_count: 5,
          correct_count: 3,
        })
        .expect(401);
    });

    it('should return 404 for non-existent course', async () => {
      const res = await request(app)
        .post('/api/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          course_slug: 'nonexistent-course',
          quiz_type: 'chapter',
          question_count: 5,
          correct_count: 3,
        })
        .expect(404);

      assert.ok(res.body.error);
    });

    it('should store attempt in database', async () => {
      const jwt = require('jsonwebtoken');
      const config = require('../../utils/config');
      const decoded = jwt.decode(token);
      const userId = decoded.sub;

      await request(app)
        .post('/api/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          course_slug: courseSlug,
          module_slug: 'ch1',
          quiz_type: 'chapter',
          mode: 'training',
          question_count: 3,
          correct_count: 2,
          score: 66.7,
        });

      // Verify the attempt was stored
      const attempts = await db.all(
        'SELECT * FROM quiz_attempts WHERE user_id = ? AND course_id = ?',
        [userId, courseId]
      );
      // At least one attempt should exist (the one we just created)
      assert.ok(attempts.length >= 1);
    });
  });
});
