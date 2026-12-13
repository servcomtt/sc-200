import { describe, expect, it } from 'vitest';
import { caseStudies, course, examBank, kqlExamples, kqlExercises, labs, lessons, sources } from '@/content';
import { allBullets, allQuestions, orderedLessons } from '@/lib/course';
import { parseInline } from '@/lib/inline';
import { domainOfBullet } from '@/lib/scoring';
import { buildIndex, search } from '@/lib/search';
import type { Block, Lesson, Question } from '@/lib/types';

const sourceIds = new Set(sources.map((s) => s.id));
const bulletIds = new Set(allBullets.map((b) => b.id));
const PLACEHOLDER = /\b(TODO|TBD|lorem ipsum|coming soon|placeholder)\b/i;

const lessonBlocks = (l: Lesson): Block[] => [...l.overview, ...l.topics.flatMap((t) => t.blocks), ...l.implementation, ...l.socExample];
const blockStrings = (b: Block): string[] =>
  b.type === 'list' ? b.items : b.type === 'table' ? [...b.headers, ...b.rows.flat()] : b.type === 'code' ? [b.code] : [b.text];

function checkQuestion(q: Question): string[] {
  const errs: string[] = [];
  if (!bulletIds.has(q.bullet)) errs.push(`unknown bullet ${q.bullet}`);
  if (q.stem.trim().length < 20) errs.push('stem too short');
  if (q.explanation.trim().length < 40) errs.push('explanation too short');
  if (q.refs.length === 0) errs.push('no Microsoft Learn reference');
  for (const r of q.refs) if (!sourceIds.has(r)) errs.push(`unknown ref ${r}`);
  if (q.caseId && !caseStudies.some((c) => c.id === q.caseId)) errs.push(`unknown case ${q.caseId}`);
  if (q.kind === 'single' || q.kind === 'multi') {
    const ids = q.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) errs.push('duplicate option ids');
    if (q.options.length < 3) errs.push('fewer than three options');
    if (q.kind === 'single' && q.correct.length !== 1) errs.push('single must have exactly one correct answer');
    if (q.kind === 'multi' && (q.correct.length < 2 || q.correct.length >= q.options.length)) errs.push('multi needs 2+ correct and at least one distractor');
    for (const c of q.correct) if (!ids.includes(c)) errs.push(`correct id ${c} is not an option`);
    for (const o of q.options) if (o.why.trim().length < 15) errs.push(`option ${o.id} has no rationale`);
    if (new Set(q.options.map((o) => o.text.trim().toLowerCase())).size !== q.options.length) errs.push('duplicate option text');
  } else if (q.kind === 'match') {
    if (q.left.length < 3) errs.push('match needs 3+ items');
    for (const l of q.left) if (!q.right.some((r) => r.id === q.pairs[l.id])) errs.push(`left ${l.id} has no valid pair`);
    if (new Set(Object.values(q.pairs)).size !== q.left.length) errs.push('match pairs must be one-to-one so the answer is unambiguous');
  } else if (q.kind === 'order') {
    const ids = q.items.map((i) => i.id).sort();
    if (q.items.length < 3) errs.push('order needs 3+ items');
    if ([...q.correctOrder].sort().join() !== ids.join()) errs.push('correctOrder must be a permutation of the items');
  }
  return errs;
}

describe('course manifest', () => {
  it('has the three exam domains with the study guide weights and 54 objectives', () => {
    expect(course.domains.map((d) => [d.id, d.weight])).toEqual([
      ['d1', '40–45%'],
      ['d2', '35–40%'],
      ['d3', '20–25%'],
    ]);
    expect(course.domains.map((d) => d.groups.reduce((n, g) => n + g.bullets.length, 0))).toEqual([27, 17, 10]);
    expect(bulletIds.size).toBe(54);
    expect(course.studyGuide.skillsMeasuredAsOf).toBe('2026-10-21');
  });
});

describe('source registry', () => {
  it('has unique ids and only Microsoft Learn https URLs', () => {
    expect(sourceIds.size).toBe(sources.length);
    for (const s of sources) {
      expect(s.url, s.id).toMatch(/^https:\/\/learn\.microsoft\.com\/en-us\//);
      expect(s.verifiedOn, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(['mcp', 'link'], s.id).toContain(s.method);
      expect(s.title.length, s.id).toBeGreaterThan(3);
    }
    expect(new Set(sources.map((s) => s.url)).size).toBe(sources.length);
  });
});

describe.each(lessons.map((l) => [l.id, l] as const))('lesson %s', (_id, l) => {
  it('has every required section with real content', () => {
    expect(l.overview.length).toBeGreaterThanOrEqual(2);
    expect(l.objectives.length).toBeGreaterThanOrEqual(3);
    expect(l.prerequisites.length).toBeGreaterThanOrEqual(2);
    expect(l.topics.length).toBeGreaterThanOrEqual(2);
    expect(l.implementation.length).toBeGreaterThanOrEqual(3);
    expect(l.socExample.length).toBeGreaterThanOrEqual(2);
    expect(l.diagram.origin).toBe('original');
    expect(l.diagram.steps.length).toBeGreaterThanOrEqual(3);
    expect(l.mistakes.length).toBeGreaterThanOrEqual(4);
    expect(l.examConsiderations.length).toBeGreaterThanOrEqual(4);
    expect(l.scenarios.length).toBeGreaterThanOrEqual(2);
    expect(l.flashcards.length).toBeGreaterThanOrEqual(6);
    expect(l.knowledgeCheck.length).toBeGreaterThanOrEqual(5);
    expect(l.summary.length).toBeGreaterThanOrEqual(4);
    expect(l.references.length).toBeGreaterThanOrEqual(2);
    expect(l.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const t of l.topics) {
      const words = t.blocks.flatMap(blockStrings).join(' ').split(/\s+/).length;
      expect(words, `topic ${t.id} is too thin to be instruction`).toBeGreaterThan(150);
      expect(t.blocks.filter((b) => b.type === 'p').length, `topic ${t.id} needs explanatory prose, not only lists`).toBeGreaterThanOrEqual(2);
    }
  });

  it('maps to real study guide objectives, in order, and every bullet has a topic', () => {
    expect(l.bullets.length).toBeGreaterThan(0);
    for (const b of l.bullets) {
      expect(bulletIds.has(b), b).toBe(true);
      expect(b.startsWith(`${l.groupId}.`), `${b} belongs to another objective group`).toBe(true);
      expect(l.topics.some((t) => t.bullets.includes(b)), `bullet ${b} has no topic`).toBe(true);
      expect(l.knowledgeCheck.some((q) => q.bullet === b) || l.flashcards.some((f) => f.bullet === b), `bullet ${b} has no assessment`).toBe(true);
    }
    const positions = l.bullets.map((b) => allBullets.findIndex((x) => x.id === b));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    for (const t of l.topics) for (const b of t.bullets) expect(l.bullets, `topic ${t.id}`).toContain(b);
  });

  it('cites registered, MCP-verified sources for every topic, diagram and reference', () => {
    const used = [...l.references, ...l.topics.flatMap((t) => t.sources), ...l.diagram.sources];
    for (const id of used) expect(sourceIds.has(id), `unknown source ${id}`).toBe(true);
    for (const t of l.topics) {
      expect(t.sources.length, `topic ${t.id} has no source`).toBeGreaterThan(0);
      for (const s of t.sources) {
        expect(sources.find((x) => x.id === s)?.method, `topic ${t.id} cites ${s}, which was not checked through the MCP connector`).toBe('mcp');
        expect(l.references, `topic source ${s} missing from lesson references`).toContain(s);
      }
    }
  });

  it('has unique, stable block ids and no placeholder text', () => {
    const ids = [
      ...lessonBlocks(l).map((b) => b.id),
      ...l.mistakes.map((m) => m.id),
      ...l.scenarios.map((s) => s.id),
      ...l.flashcards.map((f) => f.id),
      ...l.knowledgeCheck.map((q) => q.id),
    ];
    expect(new Set(ids).size, 'duplicate ids').toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9.-]+$/);
    const text = JSON.stringify(l);
    expect(text).not.toMatch(PLACEHOLDER);
    expect(text, 'em dashes are not used in course prose').not.toContain('—');
  });

  it('uses only supported inline marks, so nothing renders as raw markup', () => {
    for (const s of lessonBlocks(l).filter((b) => b.type !== 'code').flatMap(blockStrings)) {
      const plain = parseInline(s).filter((r) => !r.code).map((r) => r.text).join('');
      expect(plain, s.slice(0, 60)).not.toMatch(/\*\*|`|<\/?[a-z][^>]*>/i);
    }
  });

  it('has valid knowledge-check questions and scenarios', () => {
    for (const q of l.knowledgeCheck) {
      expect(checkQuestion(q), q.id).toEqual([]);
      expect(l.bullets, q.id).toContain(q.bullet);
    }
    for (const s of l.scenarios) {
      expect(s.answer.length, s.id).toBeGreaterThan(80);
      for (const b of s.bullets) expect(l.bullets, s.id).toContain(b);
    }
    for (const lab of l.labs) expect(labs.some((x) => x.id === lab), `unknown lab ${lab}`).toBe(true);
  });
});

describe('question bank', () => {
  it('has globally unique question ids and valid exam-only questions', () => {
    const ids = allQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of examBank) expect(checkQuestion(q), q.id).toEqual([]);
  });

  it('gives every domain questions', () => {
    for (const d of course.domains) {
      if (!orderedLessons.some((l) => l.groupId.startsWith(d.id))) continue;
      expect(allQuestions.filter((q) => domainOfBullet(q.bullet) === d.id).length, d.id).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('labs', () => {
  it.each(labs.map((l) => [l.id, l] as const))('lab %s is complete', (_id, lab) => {
    expect(lab.objective.length).toBeGreaterThan(30);
    expect(lab.scenario.length).toBeGreaterThan(80);
    expect(lab.prerequisites.length).toBeGreaterThan(0);
    expect(lab.licensing.length).toBeGreaterThan(0);
    expect(lab.setup.length).toBeGreaterThan(0);
    expect(lab.steps.length).toBeGreaterThanOrEqual(3);
    expect(lab.validation.length).toBeGreaterThan(0);
    expect(lab.troubleshooting.length).toBeGreaterThanOrEqual(2);
    expect(lab.cleanup.length).toBeGreaterThan(0);
    expect(lab.refs.length).toBeGreaterThan(0);
    for (const r of lab.refs) expect(sourceIds.has(r), r).toBe(true);
    for (const b of lab.bullets) expect(bulletIds.has(b), b).toBe(true);
    for (const s of lab.steps) expect(s.expected.length, s.id).toBeGreaterThan(15);
    for (const e of lab.kqlExercises ?? []) expect(kqlExercises.some((x) => x.id === e), e).toBe(true);
    expect(new Set(lab.steps.map((s) => s.id)).size).toBe(lab.steps.length);
    if (lab.mode === 'simulation') expect(lab.kqlExercises?.length ?? 0, 'a simulation lab must run in the simulator').toBeGreaterThan(0);
    expect(JSON.stringify(lab)).not.toMatch(PLACEHOLDER);
  });
});

describe('KQL content references', () => {
  it('exercises and examples cite registered sources and real objectives', () => {
    for (const e of kqlExercises) {
      expect(bulletIds.has(e.bullet), e.id).toBe(true);
      for (const r of e.refs) expect(sourceIds.has(r), `${e.id}: ${r}`).toBe(true);
    }
    for (const e of kqlExamples) for (const r of e.refs) expect(sourceIds.has(r), `${e.id}: ${r}`).toBe(true);
  });
});

describe('search index', () => {
  const docs = buildIndex(course, lessons, labs, kqlExercises);
  it('indexes every objective and lesson, and only links inside the app', () => {
    expect(docs.filter((d) => d.type === 'objective')).toHaveLength(54);
    expect(docs.filter((d) => d.type === 'lesson')).toHaveLength(lessons.length);
    for (const d of docs) expect(d.href).toMatch(/^\/(learn|labs|kql|notes)\//);
  });
  it('finds content, ranks title matches first, and applies filters', () => {
    const hits = search(docs, 'alert tuning', { domain: '', type: '' });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.doc.title.toLowerCase()).toContain('alert tuning');
    expect(search(docs, 'alert tuning', { domain: 'd3', type: '' }).every((h) => h.doc.domain === 'd3')).toBe(true);
    expect(search(docs, 'summarize', { domain: '', type: 'kql' }).every((h) => h.doc.type === 'kql')).toBe(true);
    expect(search(docs, 'zzzznotaword', { domain: '', type: '' })).toEqual([]);
    expect(search(docs, '   ', { domain: '', type: '' })).toEqual([]);
  });
});
