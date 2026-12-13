'use strict';

/**
 * Input validation schemas using Zod.
 *
 * Each schema corresponds to a request body, query params, or path params
 * shape expected by an API endpoint.  Use `validate()` to wrap a schema
 * into Express middleware that runs before the route handler.
 */

const { z } = require('zod');
const QuestionTypes = require('./question-types');

// ── Reusable primitives ──────────────────────────────────────────────────────

const Email = z.string().email().max(254).transform(s => s.toLowerCase());
const UserId = z.string().uuid();
const NonEmptyString = z.string().min(1, 'This field is required.');
const NonNegativeInt = z.number().int().min(0);

// ── Auth schemas ─────────────────────────────────────────────────────────────

const RegisterBody = z.object({
  email: Email,
  password: z.string().min(12).max(128),
  display_name: z.string().max(100).nullish(),
});

const LoginBody = z.object({
  email: Email,
  password: z.string().min(1),
});

const RefreshBody = z.object({
  refresh_token: z.string().min(1),
});

const ChangePasswordBody = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(12).max(128),
});

const UpdateSettingsBody = z.object({
  settings: z.record(z.string(), z.any()).optional(),
});

// ── Progress schemas ─────────────────────────────────────────────────────────

const CourseSlugParam = z.object({
  courseSlug: NonEmptyString,
});

const ModuleSlugParam = z.object({
  courseSlug: NonEmptyString,
  moduleSlug: NonEmptyString,
});

const SaveProgressBody = z.object({
  active_tab: NonNegativeInt.nullish(),
  topics_seen: z.array(z.union([z.string(), z.number()])).nullish(),
  topic_current: NonNegativeInt.nullish(),
  flashcard_index: NonNegativeInt.nullish(),
  quiz_index: NonNegativeInt.nullish(),
  quiz_score: z.number().nullish(),
  quiz_correct: NonNegativeInt.nullish(),
  quiz_attempted: NonNegativeInt.nullish(),
  progress_pct: z.number().min(0).max(100).nullish(),
  notes_text: z.string().nullish(),
}).passthrough();

// ── Quiz schemas ─────────────────────────────────────────────────────────────

const QuizAttemptBody = z.object({
  course_slug: NonEmptyString,
  module_slug: z.string().nullish(),
  quiz_type: z.string().nullish(),
  mode: z.string().nullish(),
  question_count: NonNegativeInt.nullish(),
  correct_count: NonNegativeInt.nullish(),
  score: z.number().nullish(),
  topics_filter: z.array(z.string()).nullish(),
  answer_json: z.any().nullish(),
});

// ── Lab schemas ──────────────────────────────────────────────────────────────

const LabListParams = z.object({
  courseSlug: NonEmptyString,
  moduleSlug: NonEmptyString,
});

const LabAttemptBody = z.object({
  activity_id: NonEmptyString,
});

const LabSubmitBody = z.object({
  status: z.string().nullish(),
  score: z.number().nullish(),
  passed: z.boolean().nullish(),
  time_spent_s: z.number().nullish(),
  answer_json: z.any().nullish(),
  feedback_json: z.any().nullish(),
});

const LabEventBody = z.object({
  event_type: NonEmptyString,
  payload: z.any().nullish(),
  ts: z.string().nullish(),
});

const LabAttemptsQuery = z.object({
  activity_id: z.string().nullish(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

// ── Admin schemas ────────────────────────────────────────────────────────────

const AdminUsersQuery = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  search: z.string().max(200).nullish(),
});

const AdminEnrollBody = z.object({
  user_id: UserId,
  course_slug: NonEmptyString,
  expires_at: z.string().nullish(),
});

const AdminReportsQuery = z.object({
  course_slug: z.string().nullish(),
});

// ── Question Bank schemas ────────────────────────────────────────────────────

const QuestionBankQuery = z.object({
  course_id: z.string().nullish(),
  module_id: z.string().nullish(),
  domain: z.string().nullish(),
  difficulty: z.enum(['easy', 'medium', 'hard']).nullish(),
  status: z.enum(['draft', 'published', 'archived']).nullish(),
  q: z.string().max(500).nullish(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const CreateQuestionBody = z.object({
  course_id: NonEmptyString,
  module_id: z.string().nullish(),
  domain: z.string().nullish(),
  question_text: NonEmptyString,
  option_json: z.any(),
  answer_json: z.any(),
  explanation_text: z.string().nullish(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  question_type: z.enum(QuestionTypes.ALL).default('single'),
}).superRefine((d, ctx) => {
  QuestionTypes.validate(d.question_type, d.option_json, d.answer_json)
    .forEach(message => ctx.addIssue({ code: 'custom', message, path: ['option_json'] }));
});

const EditQuestionBody = z.object({
  domain: z.string().nullish(),
  question_text: NonEmptyString.nullish(),
  option_json: z.any().nullish(),
  answer_json: z.any().nullish(),
  explanation_text: z.string().nullish(),
  difficulty: z.enum(['easy', 'medium', 'hard']).nullish(),
  question_type: z.enum(QuestionTypes.ALL).nullish(),
  status: z.enum(['draft', 'published', 'archived']).nullish(),
  module_id: z.string().nullish(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field to update is required.',
});

// ── Question Import schemas ──────────────────────────────────────────────────

const CreateImportJobBody = z.object({
  course_id: NonEmptyString,
  module_id: z.string().nullish(),
  parsing_mode: z.string().nullish(),
});

const ImportResultsBody = z.object({
  job_id: NonEmptyString,
  items: z.array(z.any()),
  error_log: z.array(z.string()).nullish(),
});

// ── Webhook schemas ──────────────────────────────────────────────────────────

const LabWebhookBody = z.object({
  attempt_id: NonEmptyString,
  user_id: UserId,
  activity_id: z.string().nullish(),
  score: z.number().nullish(),
  passed: z.boolean().nullish(),
  time_spent_s: z.number().nullish(),
  answer_json: z.any().nullish(),
  feedback_json: z.any().nullish(),
});

// ── Certificate schemas ──────────────────────────────────────────────────────

const CertificateNumberParam = z.object({
  certNumber: NonEmptyString,
});

// ── Helper: Express middleware factory ────────────────────────────────────────

/**
 * Create Express middleware that validates the request body against a Zod schema.
 * @param {z.ZodType} schema - Zod schema to validate against
 * @param {'body'|'query'|'params'} source - Which part of the request to validate
 * @returns {import('express').RequestHandler} Express middleware
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      // Default to empty object for body/query so Zod can validate missing fields
      const data = source === 'body' ? (req.body || {}) :
                   source === 'query' ? (req.query || {}) :
                   (req.params || {});
      req[source] = schema.parse(data);
      next();
    } catch (err) {
      // Handle both ZodError and any other parsing errors gracefully
      const messages = Array.isArray(err?.errors)
        ? err.errors.map(e => `${Array.isArray(e.path) ? e.path.join('.') : e.path}: ${e.message}`).join(' ')
        : String(err?.message || 'Validation failed.');
      return res.status(400).json({ error: 'Validation failed.', details: messages });
    }
  };
}

// ── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  validate,
  RegisterBody,
  LoginBody,
  RefreshBody,
  ChangePasswordBody,
  UpdateSettingsBody,
  CourseSlugParam,
  ModuleSlugParam,
  SaveProgressBody,
  QuizAttemptBody,
  LabListParams,
  LabAttemptBody,
  LabSubmitBody,
  LabEventBody,
  LabAttemptsQuery,
  AdminUsersQuery,
  AdminEnrollBody,
  AdminReportsQuery,
  QuestionBankQuery,
  CreateQuestionBody,
  EditQuestionBody,
  CreateImportJobBody,
  ImportResultsBody,
  LabWebhookBody,
  CertificateNumberParam,
};
