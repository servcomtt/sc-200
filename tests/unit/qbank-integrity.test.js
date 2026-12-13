'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { run } = require('../../scripts/question-bank/integrity');

test('published reviewed bank passes the integrity pass', () => {
  const r = run();
  assert.deepStrictEqual(r.fails, []);
  assert.ok(r.count > 0);
});
