import type { AttemptResult, Domain, Question, Response, StudyState } from './types';

/** True when the response is completely correct. No partial credit. */
export function isCorrect(q: Question, r: Response | null): boolean {
  if (!r) return false;
  if (q.kind === 'single' || q.kind === 'multi') {
    if (r.kind !== 'choice') return false;
    const want = [...q.correct].sort();
    const got = [...new Set(r.selected)].sort();
    return want.length === got.length && want.every((v, i) => v === got[i]);
  }
  if (q.kind === 'match') {
    if (r.kind !== 'match') return false;
    return q.left.every((l) => r.pairs[l.id] === q.pairs[l.id]);
  }
  if (q.kind !== 'order' || r.kind !== 'order') return false;
  return q.correctOrder.length === r.order.length && q.correctOrder.every((v, i) => v === r.order[i]);
}

/** True when the learner has given enough input for the question to be submitted. */
export function isAnswered(q: Question, r: Response | null): boolean {
  if (!r) return false;
  if (r.kind === 'choice') return r.selected.length > 0;
  if (r.kind === 'match') return q.kind === 'match' && q.left.every((l) => Boolean(r.pairs[l.id]));
  return r.order.length > 0;
}

export const domainOfBullet = (bullet: string): string => bullet.split('.')[0] ?? '';
export const groupOfBullet = (bullet: string): string => bullet.split('.').slice(0, 2).join('.');

export interface Breakdown {
  id: string;
  title: string;
  correct: number;
  total: number;
  percent: number;
}

export function percent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export function summarize(results: AttemptResult[]): { score: number; total: number; percent: number } {
  const score = results.filter((r) => r.correct).length;
  return { score, total: results.length, percent: percent(score, results.length) };
}

export function breakdownByDomain(results: AttemptResult[], domains: Domain[]): Breakdown[] {
  return domains
    .map((d) => {
      const mine = results.filter((r) => domainOfBullet(r.bullet) === d.id);
      const correct = mine.filter((r) => r.correct).length;
      return { id: d.id, title: d.title, correct, total: mine.length, percent: percent(correct, mine.length) };
    })
    .filter((b) => b.total > 0);
}

export interface WeakObjective {
  bullet: string;
  text: string;
  correct: number;
  total: number;
  percent: number;
}

/**
 * Objectives the learner is weakest on, from every recorded answer (knowledge
 * checks and practice sessions). An objective needs at least `minAnswers`
 * answers and a score under `threshold` percent to be listed.
 */
export function weakObjectives(
  state: StudyState,
  questionBullet: (questionId: string) => string | undefined,
  bulletText: (bullet: string) => string,
  minAnswers = 2,
  threshold = 70,
): WeakObjective[] {
  const tally = new Map<string, { correct: number; total: number }>();
  for (const [qid, p] of Object.entries(state.questions)) {
    const bullet = questionBullet(qid);
    if (!bullet) continue;
    const t = tally.get(bullet) ?? { correct: 0, total: 0 };
    for (const h of p.history) {
      t.total += 1;
      if (h.correct) t.correct += 1;
    }
    tally.set(bullet, t);
  }
  return [...tally.entries()]
    .map(([bullet, t]) => ({ bullet, text: bulletText(bullet), ...t, percent: percent(t.correct, t.total) }))
    .filter((w) => w.total >= minAnswers && w.percent < threshold)
    .sort((a, b) => a.percent - b.percent || b.total - a.total);
}

/** Ids of questions whose most recent answer was wrong. */
export function missedQuestionIds(state: StudyState): string[] {
  return Object.entries(state.questions)
    .filter(([, p]) => p.history.length > 0 && p.history[p.history.length - 1]!.correct === false)
    .map(([id]) => id);
}
