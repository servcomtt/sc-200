'use strict';

const test = require('node:test');
const assert = require('node:assert');
const QT = require('../../utils/question-types');

const HOT = { prompts: [
  { id: 'p1', label: 'Statement 1', choices: ['Yes', 'No'] },
  { id: 'p2', label: 'Statement 2', choices: ['Yes', 'No'] },
] };
const HOT_ANS = { p1: 0, p2: 1 };
const DD = { items: [{ id: 'a', text: 'Alpha' }, { id: 'b', text: 'Beta' }, { id: 'c', text: 'Gamma' }],
  slots: [{ id: 's1', label: 'Step 1' }, { id: 's2', label: 'Step 2' }] };
const DD_ANS = { s1: 'b', s2: 'a' };

test('all five types are known', () => {
  assert.deepStrictEqual(QT.ALL, ['single', 'multi', 'true_false', 'hotspot', 'dragdrop']);
});

test('classic types: validation', () => {
  const opts = [{ key: 'A', text: 'a' }, { key: 'B', text: 'b' }];
  assert.deepStrictEqual(QT.validate('single', opts, ['A']), []);
  assert.ok(QT.validate('single', opts, ['A', 'B']).length);
  assert.ok(QT.validate('multi', opts, ['A']).length);
  assert.ok(QT.validate('single', opts, ['Z']).length);
  assert.deepStrictEqual(QT.validate('single', JSON.stringify(opts), JSON.stringify(['B'])), []);
});

test('hotspot: valid, invalid index, unknown prompt', () => {
  assert.deepStrictEqual(QT.validate('hotspot', HOT, HOT_ANS), []);
  assert.ok(QT.validate('hotspot', HOT, { p1: 0, p2: 5 }).length);
  assert.ok(QT.validate('hotspot', HOT, { p1: 0, p2: 1, p3: 0 }).length);
  assert.ok(QT.validate('hotspot', HOT, { p1: 0 }).length);
  assert.ok(QT.validate('hotspot', { prompts: [] }, {}).length);
});

test('dragdrop: valid, duplicates need reuse, unknown item', () => {
  assert.deepStrictEqual(QT.validate('dragdrop', DD, DD_ANS), []);
  assert.ok(QT.validate('dragdrop', DD, { s1: 'a', s2: 'a' }).length);
  assert.deepStrictEqual(QT.validate('dragdrop', { ...DD, reuse: true }, { s1: 'a', s2: 'a' }), []);
  assert.ok(QT.validate('dragdrop', DD, { s1: 'a', s2: 'zzz' }).length);
});

test('scoring with partial credit', () => {
  assert.deepStrictEqual(QT.score('hotspot', HOT, HOT_ANS, { p1: 0, p2: 1 }), { correct: true, earned: 2, possible: 2 });
  assert.deepStrictEqual(QT.score('hotspot', HOT, HOT_ANS, { p1: 0, p2: 0 }), { correct: false, earned: 1, possible: 2 });
  assert.deepStrictEqual(QT.score('dragdrop', DD, DD_ANS, {}), { correct: false, earned: 0, possible: 2 });
  assert.strictEqual(QT.score('multi', [], ['A', 'B'], ['B', 'A']).correct, true);
  assert.strictEqual(QT.score('single', [], ['A'], ['B']).correct, false);
});

test('describeAnswer', () => {
  assert.deepStrictEqual(QT.describeAnswer('hotspot', HOT, HOT_ANS), ['Statement 1: Yes', 'Statement 2: No']);
  assert.deepStrictEqual(QT.describeAnswer('dragdrop', DD, DD_ANS), ['Step 1: Beta', 'Step 2: Alpha']);
});

test('request schemas accept new types and reject bad payloads', () => {
  const { CreateQuestionBody, EditQuestionBody } = require('../../utils/validation');
  const base = { course_id: 'sc-200', question_text: 'Q?', explanation_text: null };
  assert.ok(CreateQuestionBody.safeParse({ ...base, question_type: 'hotspot', option_json: HOT, answer_json: HOT_ANS }).success);
  assert.ok(!CreateQuestionBody.safeParse({ ...base, question_type: 'hotspot', option_json: HOT, answer_json: { p1: 9, p2: 1 } }).success);
  assert.ok(!CreateQuestionBody.safeParse({ ...base, question_type: 'nonsense', option_json: [], answer_json: [] }).success);
  assert.ok(EditQuestionBody.safeParse({ question_type: 'dragdrop' }).success);
});

test('SQLite migration allows new types and is idempotent', async (t) => {
  let openSqlite;
  try { ({ openSqlite } = require('../../db/sqlite-open')); } catch { return t.skip('sqlite-open unavailable'); }
  const fs = require('fs'); const os = require('os'); const path = require('path');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qt-')), 't.db');
  let db;
  try { ({ db } = openSqlite(file)); } catch { return t.skip('no sqlite engine'); }
  const { migrate } = require('../../scripts/migrate-question-types');
  const legacy = fs.readFileSync(path.join(__dirname, '../../db/schema.qbank.sqlite.sql'), 'utf8')
    .replace(/\('single','multi','true_false','hotspot','dragdrop'\)/g, "('single','multi','true_false')");
  db.exec("CREATE TABLE users(id TEXT PRIMARY KEY, display_name TEXT); CREATE TABLE courses(id TEXT PRIMARY KEY, slug TEXT, title TEXT); CREATE TABLE modules(id TEXT PRIMARY KEY); INSERT INTO courses VALUES('c','s','t')");
  db.exec(legacy);
  db.exec("INSERT INTO question_bank(id,course_id,question_text,option_json,answer_json) VALUES('q1','c','t','[]','[]')");
  assert.throws(() => db.exec("INSERT INTO question_bank(id,course_id,question_text,option_json,answer_json,question_type) VALUES('x','c','t','{}','{}','hotspot')"));
  assert.strictEqual(migrate(db).question_bank, 'migrated');
  assert.strictEqual(migrate(db).question_bank, 'already migrated');
  db.exec("INSERT INTO question_bank(id,course_id,question_text,option_json,answer_json,question_type) VALUES('q2','c','t','{}','{}','dragdrop')");
  assert.strictEqual(db.prepare('SELECT COUNT(*) n FROM question_bank').get().n, 2);
});
