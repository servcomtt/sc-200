import type { Domain, Question } from './types';
import { domainOfBullet } from './scoring';

/** Small deterministic PRNG (mulberry32) so a seed reproduces a session. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * How many questions each domain gets in a session of `count` questions.
 *
 * Uses the midpoint of each domain's study-guide weight range (42.5 / 37.5 /
 * 22.5 for SC-200), normalised to the selected domains, with largest-remainder
 * rounding so the counts always add up to `count`.
 */
export function domainQuota(domains: Domain[], selected: string[], count: number): Record<string, number> {
  const chosen = domains.filter((d) => selected.includes(d.id));
  const quota: Record<string, number> = {};
  if (chosen.length === 0 || count <= 0) return quota;
  const mid = (d: Domain) => (d.weightMin + d.weightMax) / 2;
  const totalWeight = chosen.reduce((sum, d) => sum + mid(d), 0);
  const exact = chosen.map((d) => ({ id: d.id, value: (mid(d) / totalWeight) * count }));
  let assigned = 0;
  for (const e of exact) {
    quota[e.id] = Math.floor(e.value);
    assigned += quota[e.id]!;
  }
  const byRemainder = [...exact].sort((a, b) => (b.value % 1) - (a.value % 1));
  for (let i = 0; assigned < count; i++, assigned++) {
    const id = byRemainder[i % byRemainder.length]!.id;
    quota[id] = (quota[id] ?? 0) + 1;
  }
  return quota;
}

export interface ExamConfig {
  domains: string[];
  count: number;
  seed: number;
  /** Restrict to these question ids (for review of missed/flagged items). */
  only?: string[];
}

/**
 * Pick and order the questions for a session. Selection is weighted by domain;
 * if a domain's pool is too small its shortfall is filled from the others so
 * the session still reaches the requested length when the bank allows it.
 */
export function assembleExam(bank: Question[], domains: Domain[], config: ExamConfig): Question[] {
  const rand = rng(config.seed);
  let pool = bank.filter((q) => config.domains.includes(domainOfBullet(q.bullet)));
  if (config.only) {
    const allow = new Set(config.only);
    pool = pool.filter((q) => allow.has(q.id));
  }
  const count = Math.min(config.count, pool.length);
  const quota = domainQuota(domains, config.domains, count);
  const picked: Question[] = [];
  const leftovers: Question[] = [];
  for (const d of domains) {
    if (!config.domains.includes(d.id)) continue;
    const mine = shuffle(pool.filter((q) => domainOfBullet(q.bullet) === d.id), rand);
    const take = quota[d.id] ?? 0;
    picked.push(...mine.slice(0, take));
    leftovers.push(...mine.slice(take));
  }
  if (picked.length < count) picked.push(...shuffle(leftovers, rand).slice(0, count - picked.length));

  // Keep questions that share a case study together, in bank order.
  const shuffled = shuffle(picked, rand);
  const seenCases = new Set<string>();
  const ordered: Question[] = [];
  for (const q of shuffled) {
    if (!q.caseId) {
      ordered.push(q);
      continue;
    }
    if (seenCases.has(q.caseId)) continue;
    seenCases.add(q.caseId);
    ordered.push(...picked.filter((x) => x.caseId === q.caseId));
  }
  return ordered;
}

/** Shuffle answer options for display without changing option ids. */
export function shuffledOptionIds(q: Question, seed: number): string[] {
  const rand = rng(seed ^ hash(q.id));
  if (q.kind === 'single' || q.kind === 'multi') return shuffle(q.options.map((o) => o.id), rand);
  if (q.kind === 'match') return shuffle(q.right.map((o) => o.id), rand);
  if (q.kind !== 'order') return [];
  // Never present an ordering question already in the correct order.
  let order = shuffle(q.items.map((o) => o.id), rand);
  if (order.length > 1 && order.every((v, i) => v === q.correctOrder[i])) order = [...order.slice(1), order[0]!];
  return order;
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Suggested time limit: 100 seconds per question, rounded up to a minute. */
export const timeLimitSeconds = (questionCount: number): number => Math.ceil((questionCount * 100) / 60) * 60;

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
