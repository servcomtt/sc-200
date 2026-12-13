'use strict';

/**
 * Test Fixtures
 *
 * Sample data for integration tests.  Each fixture returns a fresh set of
 * records with unique IDs so tests remain isolated.
 */

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a test user and insert it into the database.
 * @param {Object} db - Database abstraction
 * @param {Object} [options] - Override defaults
 * @returns {Promise<{user: Object, token: string}>}
 */
async function createTestUser(db, options = {}) {
  const {
    email = `test-${uuidv4().slice(0, 8)}@example.com`,
    password = 'TestPass123!',
    displayName = 'Test User',
    role = 'student',
  } = options;

  const id = uuidv4();
  const hash = await bcrypt.hash(password, 12);

  await db.run(
    'INSERT INTO users (id, email, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [id, email.toLowerCase(), displayName, hash, role]
  );

  const user = await db.get(
    'SELECT id, email, display_name, role FROM users WHERE id = ?',
    [id]
  );

  // Issue JWT token
  const jwt = require('jsonwebtoken');
  const config = require('../../utils/config');
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.JWT_SECRET,
    { expiresIn: '4h', issuer: 'sc200-api', audience: 'sc200-app' }
  );

  return { user, token, password };
}

/**
 * Create a test course with modules and enroll a user.
 * @param {Object} db - Database abstraction
 * @param {string} userId - User ID to enroll
 * @param {Object} [options] - Override defaults
 * @returns {Promise<{course: Object, modules: Array}>}
 */
async function createTestCourse(db, userId, options = {}) {
  const courseId = uuidv4();
  const slug = options.slug || `course-${uuidv4().slice(0, 8)}`;

  await db.run(
    `INSERT INTO courses (id, slug, exam_code, title, description, chapter_count, passing_score, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      courseId,
      slug,
      options.examCode || 'SC-200',
      options.title || 'Microsoft Security Operations Analyst',
      options.description || 'Practice course for SC-200 exam',
      5,
      70.0,
      1,
    ]
  );

  // Enroll user
  await db.run(
    `INSERT INTO course_enrollments (id, user_id, course_id, is_active)
     VALUES (?, ?, ?, ?)`,
    [uuidv4(), userId, courseId, 1]
  );

  // Create modules
  const modules = [];
  const moduleSlugs = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'];
  const moduleTitles = [
    'Monitor Microsoft 365 Core Services',
    'Monitor Azure Resources and Hybrid Infrastructure',
    'Perform and Protect Data Analysis',
    'Respond to and Remediate Security Alerts and Incidents',
    'Implement and Monitor Security Solutions',
  ];

  for (let i = 0; i < 5; i++) {
    const moduleId = uuidv4();
    await db.run(
      `INSERT INTO modules (id, course_id, slug, title, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [moduleId, courseId, moduleSlugs[i], moduleTitles[i], i, 1]
    );
    modules.push({ id: moduleId, slug: moduleSlugs[i], title: moduleTitles[i] });
  }

  const course = await db.get('SELECT * FROM courses WHERE id = ?', [courseId]);
  return { course, modules };
}

/**
 * Create questions in the question bank.
 * @param {Object} db - Database abstraction
 * @param {string} courseId - Course ID
 * @param {string} [moduleId] - Optional module ID
 * @param {number} [count] - Number of questions to create
 * @returns {Promise<Array>} Created questions
 */
async function createQuestions(db, courseId, moduleId, count = 5) {
  const questions = [];
  const sampleQuestions = [
    {
      text: 'Which Microsoft 365 service provides email protection?',
      options: [
        { key: 'A', text: 'Microsoft Defender for Office 365' },
        { key: 'B', text: 'Azure Sentinel' },
        { key: 'C', text: 'Microsoft Intune' },
        { key: 'D', text: 'Azure Policy' },
      ],
      answer: ['A'],
      explanation: 'Defender for Office 365 provides advanced email security.',
      type: 'single',
      domain: 'Data Analysis',
    },
    {
      text: 'What is KQL used for in Microsoft Sentinel?',
      options: [
        { key: 'A', text: 'Managing virtual machines' },
        { key: 'B', text: 'Querying log data' },
        { key: 'C', text: 'Configuring firewalls' },
        { key: 'D', text: 'Deploying containers' },
      ],
      answer: ['B'],
      explanation: 'KQL (Kusto Query Language) is used for querying log data.',
      type: 'single',
      domain: 'Data Analysis',
    },
    {
      text: 'Which tool monitors Azure resources?',
      options: [
        { key: 'A', text: 'Azure Monitor' },
        { key: 'B', text: 'Microsoft Intune' },
        { key: 'C', text: 'Azure DevOps' },
        { key: 'D', text: 'Azure Backup' },
      ],
      answer: ['A'],
      explanation: 'Azure Monitor provides comprehensive monitoring for Azure.',
      type: 'single',
      domain: 'Azure Resources',
    },
    {
      text: 'What does Microsoft Defender XDR provide?',
      options: [
        { key: 'A', text: 'Endpoint detection and response' },
        { key: 'B', text: 'Extended detection and response' },
        { key: 'C', text: 'External detection and response' },
        { key: 'D', text: 'Express detection and response' },
      ],
      answer: ['B'],
      explanation: 'XDR stands for Extended Detection and Response.',
      type: 'single',
      domain: 'Security Solutions',
    },
    {
      text: 'Which service manages security alerts in Microsoft 365?',
      options: [
        { key: 'A', text: 'Microsoft 365 Defender portal' },
        { key: 'B', text: 'Azure Portal' },
        { key: 'C', text: 'Microsoft Teams' },
        { key: 'D', text: 'SharePoint Admin' },
      ],
      answer: ['A'],
      explanation: 'The M365 Defender portal centralizes security alerts.',
      type: 'single',
      domain: 'Alerts & Incidents',
    },
  ];

  for (let i = 0; i < count; i++) {
    const q = sampleQuestions[i % sampleQuestions.length];
    const qId = uuidv4();
    await db.run(
      `INSERT INTO question_bank (id, course_id, module_id, domain, question_text,
       option_json, answer_json, explanation_text, difficulty, question_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        qId,
        courseId,
        moduleId || null,
        q.domain,
        q.text,
        JSON.stringify(q.options),
        JSON.stringify(q.answer),
        q.explanation,
        'medium',
        q.type,
        'published',
      ]
    );
    questions.push({ id: qId, ...q });
  }

  return questions;
}

module.exports = {
  createTestUser,
  createTestCourse,
  createQuestions,
};
