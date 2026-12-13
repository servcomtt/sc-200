import { beforeEach, describe, expect, it } from 'vitest';
import { course } from '@/content';
import { assembleExam, domainQuota, formatClock, shuffledOptionIds, timeLimitSeconds } from '@/lib/exam';
import { applyHighlights, exportNotesMarkdown, parseInline, plainText, resolveAnnotation } from '@/lib/inline';
import { breakdownByDomain, isAnswered, isCorrect, missedQuestionIds, summarize, weakObjectives } from '@/lib/scoring';
import {
  STORAGE_KEY,
  addAttempt,
  emptyState,
  exportBackup,
  importBackup,
  isBookmarked,
  loadState,
  logActivity,
  markTopicSeen,
  recordAnswer,
  recordCheck,
  recordKql,
  removeAnnotation,
  sanitizeState,
  saveState,
  setLessonComplete,
  setPrefs,
  toggleBookmark,
  toggleFlag,
  toggleLabStep,
  upsertAnnotation,
} from '@/lib/storage';
import type { Annotation, ChoiceQuestion, MatchQuestion, OrderQuestion, Question } from '@/lib/types';

const V = 'test';
const single: ChoiceQuestion = {
  id: 'q1', kind: 'single', bullet: 'd1.a.1', stem: 's', explanation: 'e', refs: [],
  options: [{ id: 'a', text: 'A', why: '' }, { id: 'b', text: 'B', why: '' }], correct: ['b'],
};
const multi: ChoiceQuestion = { ...single, id: 'q2', kind: 'multi', bullet: 'd2.a.1', correct: ['a', 'b'] };
const match: MatchQuestion = {
  id: 'q3', kind: 'match', bullet: 'd3.a.1', stem: 's', explanation: 'e', refs: [],
  left: [{ id: 'l1', text: '' }, { id: 'l2', text: '' }], right: [{ id: 'r1', text: '' }, { id: 'r2', text: '' }], pairs: { l1: 'r2', l2: 'r1' },
};
const order: OrderQuestion = {
  id: 'q4', kind: 'order', bullet: 'd1.b.1', stem: 's', explanation: 'e', refs: [],
  items: [{ id: 'x', text: '' }, { id: 'y', text: '' }, { id: 'z', text: '' }], correctOrder: ['x', 'y', 'z'],
};

describe('scoring', () => {
  it('scores each question kind with no partial credit', () => {
    expect(isCorrect(single, { kind: 'choice', selected: ['b'] })).toBe(true);
    expect(isCorrect(single, { kind: 'choice', selected: ['a'] })).toBe(false);
    expect(isCorrect(single, null)).toBe(false);
    expect(isCorrect(multi, { kind: 'choice', selected: ['b', 'a'] })).toBe(true);
    expect(isCorrect(multi, { kind: 'choice', selected: ['a'] })).toBe(false);
    expect(isCorrect(multi, { kind: 'choice', selected: ['a', 'b', 'c'] })).toBe(false);
    expect(isCorrect(match, { kind: 'match', pairs: { l1: 'r2', l2: 'r1' } })).toBe(true);
    expect(isCorrect(match, { kind: 'match', pairs: { l1: 'r2', l2: 'r2' } })).toBe(false);
    expect(isCorrect(order, { kind: 'order', order: ['x', 'y', 'z'] })).toBe(true);
    expect(isCorrect(order, { kind: 'order', order: ['y', 'x', 'z'] })).toBe(false);
    expect(isCorrect(order, { kind: 'choice', selected: ['x'] })).toBe(false);
  });

  it('knows when a question has been answered', () => {
    expect(isAnswered(single, { kind: 'choice', selected: [] })).toBe(false);
    expect(isAnswered(match, { kind: 'match', pairs: { l1: 'r1' } })).toBe(false);
    expect(isAnswered(match, { kind: 'match', pairs: { l1: 'r1', l2: 'r2' } })).toBe(true);
  });

  it('summarises and breaks down by domain', () => {
    const results = [
      { questionId: 'q1', bullet: 'd1.a.1', correct: true, response: null },
      { questionId: 'q4', bullet: 'd1.b.1', correct: false, response: null },
      { questionId: 'q2', bullet: 'd2.a.1', correct: true, response: null },
    ];
    expect(summarize(results)).toEqual({ score: 2, total: 3, percent: 67 });
    const b = breakdownByDomain(results, course.domains);
    expect(b.map((x) => [x.id, x.percent])).toEqual([['d1', 50], ['d2', 100]]);
  });

  it('finds weak objectives and missed questions from answer history', () => {
    let s = emptyState(V);
    s = recordAnswer(s, 'q1', false, 1);
    s = recordAnswer(s, 'q1', false, 2);
    s = recordAnswer(s, 'q2', true, 3);
    s = recordAnswer(s, 'q2', true, 4);
    const weak = weakObjectives(s, (id) => ({ q1: 'd1.a.1', q2: 'd2.a.1' })[id], (b) => b);
    expect(weak.map((w) => w.bullet)).toEqual(['d1.a.1']);
    expect(missedQuestionIds(s)).toEqual(['q1']);
    s = recordAnswer(s, 'q1', true, 5);
    expect(missedQuestionIds(s)).toEqual([]);
  });
});

describe('exam assembly', () => {
  const bank: Question[] = [];
  for (const d of ['d1', 'd2', 'd3']) for (let i = 0; i < 40; i++) bank.push({ ...single, id: `${d}-${i}`, bullet: `${d}.a.1` });
  const all = ['d1', 'd2', 'd3'];

  it('weights questions by the study guide domain ranges', () => {
    // Midpoints 42.5 / 37.5 / 22.5 of 102.5 -> 41.5%, 36.6%, 22.0%
    expect(domainQuota(course.domains, all, 50)).toEqual({ d1: 21, d2: 18, d3: 11 });
    expect(domainQuota(course.domains, all, 40)).toEqual({ d1: 16, d2: 15, d3: 9 });
    expect(Object.values(domainQuota(course.domains, all, 7)).reduce((a, b) => a + b, 0)).toBe(7);
    expect(domainQuota(course.domains, ['d3'], 10)).toEqual({ d3: 10 });
    expect(domainQuota(course.domains, [], 10)).toEqual({});
  });

  it('assembles a weighted, shuffled, reproducible session', () => {
    const a = assembleExam(bank, course.domains, { domains: all, count: 50, seed: 7 });
    const b = assembleExam(bank, course.domains, { domains: all, count: 50, seed: 7 });
    const c = assembleExam(bank, course.domains, { domains: all, count: 50, seed: 8 });
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a.map((q) => q.id)).not.toEqual(c.map((q) => q.id));
    expect(new Set(a.map((q) => q.id)).size).toBe(50);
    expect(a.filter((q) => q.bullet.startsWith('d1')).length).toBe(21);
  });

  it('fills a short domain from the others and honours the only-filter', () => {
    const small = bank.filter((q) => !q.bullet.startsWith('d3') || q.id === 'd3-0');
    expect(assembleExam(small, course.domains, { domains: all, count: 30, seed: 1 })).toHaveLength(30);
    const only = assembleExam(bank, course.domains, { domains: all, count: 10, seed: 1, only: ['d1-1', 'd2-2'] });
    expect(only.map((q) => q.id).sort()).toEqual(['d1-1', 'd2-2']);
  });

  it('keeps case-study questions together', () => {
    const withCase = bank.map((q, i) => (i < 3 ? { ...q, caseId: 'case-1' } : q));
    const picked = assembleExam(withCase, course.domains, { domains: all, count: 120, seed: 3 });
    const positions = picked.map((q, i) => (q.caseId ? i : -1)).filter((i) => i >= 0);
    expect(positions).toHaveLength(3);
    expect(positions[2]! - positions[0]!).toBe(2);
  });

  it('shuffles options deterministically and never shows an ordering question solved', () => {
    expect(shuffledOptionIds(single, 5)).toEqual(shuffledOptionIds(single, 5));
    expect([...shuffledOptionIds(single, 5)].sort()).toEqual(['a', 'b']);
    for (let seed = 0; seed < 40; seed++) expect(shuffledOptionIds(order, seed)).not.toEqual(order.correctOrder);
  });

  it('computes time limits and formats the clock', () => {
    expect(timeLimitSeconds(50)).toBe(5040);
    expect(formatClock(5040)).toBe('84:00');
    expect(formatClock(-3)).toBe('0:00');
  });
});

describe('inline text and highlights', () => {
  it('parses code and bold marks and never produces HTML', () => {
    expect(parseInline('Use `where` and **filter** <b>early</b>')).toEqual([
      { text: 'Use ' }, { text: 'where', code: true }, { text: ' and ' }, { text: 'filter', bold: true }, { text: ' <b>early</b>' },
    ]);
    expect(plainText('Use `where` and **filter**')).toBe('Use where and filter');
  });

  it('splits runs at highlight boundaries, across formatting', () => {
    const runs = parseInline('Use `where` early');
    const segs = applyHighlights(runs, [{ id: 'a1', start: 2, end: 7, color: 'green', hasNote: true }]);
    expect(segs.map((s) => [s.text, s.annotationId ?? null])).toEqual([['Us', null], ['e ', 'a1'], ['whe', 'a1'], ['re', null], [' early', null]]);
    expect(segs.map((s) => s.text).join('')).toBe('Use where early');
    expect(segs[2]!.code).toBe(true);
  });

  it('re-anchors a highlight by its quote when the lesson text changes, and orphans it when the quote is gone', () => {
    const a = { start: 4, end: 9, quote: 'where' };
    expect(resolveAnnotation('Use where early', a)).toEqual({ start: 4, end: 9 });
    expect(resolveAnnotation('Always use where early', a)).toEqual({ start: 11, end: 16 });
    expect(resolveAnnotation('Filter early', a)).toBeNull();
  });

  it('exports notes as Markdown grouped by lesson', () => {
    const ann: Annotation = { id: 'a', lessonId: 'L', anchorId: 'x', start: 0, end: 3, quote: 'abc', color: 'blue', note: 'remember', createdAt: 1, updatedAt: 1 };
    const md = exportNotesMarkdown([ann], () => 'Lesson title');
    expect(md).toContain('## Lesson title');
    expect(md).toContain('> abc');
    expect(md).toContain('remember');
  });
});

describe('learner state storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('round-trips through localStorage', () => {
    let s = emptyState(V);
    s = markTopicSeen(s, 'L1', 't1');
    s = setLessonComplete(s, 'L1', true, 100);
    s = recordCheck(s, 'L1', 4, 5, 200);
    s = toggleFlag(recordAnswer(s, 'q1', true, 300), 'q1');
    s = toggleBookmark(s, { kind: 'lesson', id: 'L1', title: 'Lesson', href: '/learn/L1/', at: 1 });
    s = toggleLabStep(s, 'lab1', 's1', 1, 400);
    s = recordKql(s, 'ex1', 'T | take 1', true, 500);
    s = logActivity(s, 'Lesson', '/learn/L1/', 600);
    s = setPrefs(s, { theme: 'dark', textSize: 'large' });
    expect(saveState(s)).toBe(true);
    const back = loadState(V);
    expect(back).toEqual(s);
    expect(back.lessons.L1?.completedAt).toBe(100);
    expect(back.labs.lab1?.completedAt).toBe(400);
    expect(back.kql.ex1?.solvedAt).toBe(500);
    expect(isBookmarked(back, 'lesson', 'L1')).toBe(true);
    expect(back.lastLocation).toEqual({ href: '/learn/L1/', label: 'Lesson' });
  });

  it('survives corrupt or hostile stored data without throwing', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadState(V)).toEqual(emptyState(V));
    const hostile = sanitizeState(
      {
        lessons: 'x',
        questions: { q: { history: [{ correct: 'yes' }, { correct: true, at: 5 }], confidence: 'huge' } },
        attempts: [{ id: 1 }, null],
        annotations: [{ id: 'a', lessonId: 'L', anchorId: 'b', quote: 'q', start: 5, end: 2 }, { id: 'ok', lessonId: 'L', anchorId: 'b', quote: 'q', start: 0, end: 1, color: 'javascript:alert(1)' }],
        bookmarks: [{ kind: 'lesson', id: 'x', title: 't', href: 'https://evil.example/' }, { kind: 'lesson', id: 'y', title: 't', href: '//evil.example' }, { kind: 'lesson', id: 'z', title: 't', href: '/learn/z/' }],
        activity: [{ at: 1, label: 'l', href: 'javascript:alert(1)' }],
        lastLocation: { href: 'https://evil.example', label: 'x' },
        prefs: { theme: '"><script>', assistantUrl: 'javascript:alert(1)', assistantEnabled: 'true' },
      },
      V,
    );
    expect(hostile.lessons).toEqual({});
    expect(hostile.questions.q).toEqual({ history: [{ correct: true, at: 5 }] });
    expect(hostile.attempts).toEqual([]);
    expect(hostile.annotations.map((a) => [a.id, a.color])).toEqual([['ok', 'yellow']]);
    expect(hostile.bookmarks.map((b) => b.id)).toEqual(['z']);
    expect(hostile.activity).toEqual([]);
    expect(hostile.lastLocation).toBeNull();
    expect(hostile.prefs.theme).toBe('system');
    expect(hostile.prefs.assistantUrl).toBe('http://localhost:11434');
    expect(hostile.prefs.assistantEnabled).toBe(false);
  });

  it('adds, edits and deletes annotations', () => {
    const a: Annotation = { id: 'a', lessonId: 'L', anchorId: 'x', start: 0, end: 3, quote: 'abc', color: 'yellow', note: '', createdAt: 1, updatedAt: 1 };
    let s = upsertAnnotation(emptyState(V), a);
    s = upsertAnnotation(s, { ...a, note: 'edited', color: 'pink' });
    expect(s.annotations).toHaveLength(1);
    expect(s.annotations[0]).toMatchObject({ note: 'edited', color: 'pink' });
    expect(removeAnnotation(s, 'a').annotations).toEqual([]);
  });

  it('backs up and restores, and rejects files that are not backups', () => {
    let s = addAttempt(emptyState(V), { id: 'x', mode: 'timed', label: 'All', score: 3, total: 4, percent: 75, finishedAt: 9, timeUsedSeconds: 60, results: [{ questionId: 'q', bullet: 'd1.a.1', correct: true, response: null }] });
    s = upsertAnnotation(s, { id: 'a', lessonId: 'L', anchorId: 'x', start: 0, end: 3, quote: 'abc', color: 'green', note: 'n', createdAt: 1, updatedAt: 1 });
    const restored = importBackup(exportBackup(s), V);
    expect(restored.ok && restored.state).toEqual(s);
    expect(importBackup('nope', V)).toEqual({ ok: false, error: 'The file is not valid JSON.' });
    expect(importBackup('{"kind":"other"}', V).ok).toBe(false);
    expect(importBackup('x'.repeat(5_000_001), V).ok).toBe(false);
  });

  it('caps history lengths so storage cannot grow without bound', () => {
    let s = emptyState(V);
    for (let i = 0; i < 80; i++) {
      s = addAttempt(s, { id: `a${i}`, mode: 'study', label: '', score: 1, total: 1, percent: 100, finishedAt: i, timeUsedSeconds: 1, results: [] });
      s = logActivity(s, `l${i}`, `/x/${i}/`, i);
      s = recordAnswer(s, 'q', true, i);
    }
    expect(s.attempts).toHaveLength(50);
    expect(s.activity).toHaveLength(30);
    expect(s.questions.q?.history).toHaveLength(20);
  });
});
