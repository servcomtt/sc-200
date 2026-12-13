import type {
  Activity,
  Annotation,
  Bookmark,
  ExamAttempt,
  HighlightColor,
  LessonProgress,
  Preferences,
  QuestionProgress,
  StudyState,
} from './types';

/**
 * Versioned learner-state adapter. Components never touch localStorage
 * directly; they go through StudyProvider, which calls these functions.
 *
 * Everything read from storage (or from an imported backup file) is treated as
 * untrusted: it is user-editable and outlives app versions, so each field is
 * validated and malformed entries are dropped individually.
 */

export const STORAGE_KEY = 'sc200-study-state-v1';
export const THEME_KEY = 'sc200-theme';

export const DEFAULT_PREFS: Preferences = {
  theme: 'system',
  textSize: 'normal',
  focusMode: false,
  assistantEnabled: false,
  assistantUrl: 'http://localhost:11434',
  assistantModel: 'llama3.2',
};

export function emptyState(contentVersion: string): StudyState {
  return {
    schemaVersion: 1,
    contentVersion,
    lessons: {},
    questions: {},
    attempts: [],
    annotations: [],
    bookmarks: [],
    labs: {},
    kql: {},
    flashcards: {},
    activity: [],
    lastLocation: null,
    prefs: { ...DEFAULT_PREFS },
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const strArray = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isStr) : []);
const clip = (s: string, max: number) => (s.length > max ? s.slice(0, max) : s);

const COLORS: HighlightColor[] = ['yellow', 'green', 'blue', 'pink'];

function sanitizeLessons(v: unknown): StudyState['lessons'] {
  if (!isRecord(v)) return {};
  const out: StudyState['lessons'] = {};
  for (const [id, e] of Object.entries(v)) {
    if (!isRecord(e)) continue;
    const entry: LessonProgress = {
      topicsSeen: strArray(e.topicsSeen),
      checks: Array.isArray(e.checks)
        ? e.checks
            .filter(
              (c): c is { score: number; total: number; at: number } =>
                isRecord(c) && isNum(c.score) && isNum(c.total) && isNum(c.at),
            )
            .map((c) => ({ score: c.score, total: c.total, at: c.at }))
        : [],
    };
    if (isStr(e.lastTopic)) entry.lastTopic = e.lastTopic;
    if (isNum(e.completedAt)) entry.completedAt = e.completedAt;
    out[id] = entry;
  }
  return out;
}

function sanitizeQuestions(v: unknown): StudyState['questions'] {
  if (!isRecord(v)) return {};
  const out: StudyState['questions'] = {};
  for (const [id, e] of Object.entries(v)) {
    if (!isRecord(e)) continue;
    const entry: QuestionProgress = {
      history: Array.isArray(e.history)
        ? e.history
            .filter(
              (h): h is { correct: boolean; at: number } =>
                isRecord(h) && typeof h.correct === 'boolean' && isNum(h.at),
            )
            .map((h) => ({ correct: h.correct, at: h.at }))
        : [],
    };
    if (typeof e.flagged === 'boolean') entry.flagged = e.flagged;
    if (e.confidence === 'low' || e.confidence === 'medium' || e.confidence === 'high') {
      entry.confidence = e.confidence;
    }
    out[id] = entry;
  }
  return out;
}

function sanitizeAttempts(v: unknown): ExamAttempt[] {
  if (!Array.isArray(v)) return [];
  const out: ExamAttempt[] = [];
  for (const a of v) {
    if (!isRecord(a)) continue;
    if (!isStr(a.id) || !isNum(a.score) || !isNum(a.total) || !isNum(a.percent)) continue;
    if (!isNum(a.finishedAt) || !isNum(a.timeUsedSeconds) || !Array.isArray(a.results)) continue;
    out.push({
      id: a.id,
      mode: a.mode === 'timed' ? 'timed' : 'study',
      label: isStr(a.label) ? clip(a.label, 120) : 'Practice session',
      score: a.score,
      total: a.total,
      percent: a.percent,
      finishedAt: a.finishedAt,
      timeUsedSeconds: a.timeUsedSeconds,
      results: a.results
        .filter(
          (r): r is { questionId: string; bullet: string; correct: boolean } =>
            isRecord(r) && isStr(r.questionId) && isStr(r.bullet) && typeof r.correct === 'boolean',
        )
        .map((r) => ({ questionId: r.questionId, bullet: r.bullet, correct: r.correct, response: null })),
    });
  }
  return out.slice(0, 50);
}

function sanitizeAnnotations(v: unknown): Annotation[] {
  if (!Array.isArray(v)) return [];
  const out: Annotation[] = [];
  for (const a of v) {
    if (!isRecord(a)) continue;
    if (!isStr(a.id) || !isStr(a.lessonId) || !isStr(a.anchorId) || !isStr(a.quote)) continue;
    if (!isNum(a.start) || !isNum(a.end) || a.end <= a.start) continue;
    out.push({
      id: a.id,
      lessonId: a.lessonId,
      anchorId: a.anchorId,
      start: a.start,
      end: a.end,
      quote: clip(a.quote, 2000),
      color: COLORS.includes(a.color as HighlightColor) ? (a.color as HighlightColor) : 'yellow',
      note: isStr(a.note) ? clip(a.note, 5000) : '',
      createdAt: isNum(a.createdAt) ? a.createdAt : 0,
      updatedAt: isNum(a.updatedAt) ? a.updatedAt : 0,
    });
  }
  return out.slice(0, 2000);
}

/** Only same-site relative links are ever stored or followed. */
const safeHref = (v: unknown): string | null =>
  isStr(v) && v.startsWith('/') && !v.startsWith('//') ? clip(v, 300) : null;

function sanitizeBookmarks(v: unknown): Bookmark[] {
  if (!Array.isArray(v)) return [];
  const out: Bookmark[] = [];
  for (const b of v) {
    if (!isRecord(b)) continue;
    const href = safeHref(b.href);
    if (!href || !isStr(b.id) || !isStr(b.title)) continue;
    if (b.kind !== 'lesson' && b.kind !== 'topic' && b.kind !== 'lab' && b.kind !== 'kql') continue;
    out.push({
      kind: b.kind,
      id: b.id,
      title: clip(b.title, 200),
      href,
      at: isNum(b.at) ? b.at : 0,
      ...(isStr(b.query) ? { query: clip(b.query, 5000) } : {}),
    });
  }
  return out.slice(0, 500);
}

function sanitizeActivity(v: unknown): Activity[] {
  if (!Array.isArray(v)) return [];
  const out: Activity[] = [];
  for (const a of v) {
    if (!isRecord(a)) continue;
    const href = safeHref(a.href);
    if (!href || !isStr(a.label) || !isNum(a.at)) continue;
    out.push({ at: a.at, label: clip(a.label, 200), href });
  }
  return out.slice(0, 30);
}

function sanitizePrefs(v: unknown): Preferences {
  if (!isRecord(v)) return { ...DEFAULT_PREFS };
  const url = isStr(v.assistantUrl) && /^https?:\/\//i.test(v.assistantUrl) ? clip(v.assistantUrl, 300) : DEFAULT_PREFS.assistantUrl;
  return {
    theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : 'system',
    textSize: v.textSize === 'large' ? 'large' : 'normal',
    focusMode: v.focusMode === true,
    assistantEnabled: v.assistantEnabled === true,
    assistantUrl: url,
    assistantModel: isStr(v.assistantModel) && v.assistantModel.trim() ? clip(v.assistantModel.trim(), 80) : DEFAULT_PREFS.assistantModel,
  };
}

/** Turn any parsed JSON value into a valid StudyState. */
export function sanitizeState(parsed: unknown, contentVersion: string): StudyState {
  if (!isRecord(parsed)) return emptyState(contentVersion);
  const labs: StudyState['labs'] = {};
  if (isRecord(parsed.labs)) {
    for (const [id, e] of Object.entries(parsed.labs)) {
      if (!isRecord(e)) continue;
      labs[id] = { stepsDone: strArray(e.stepsDone), ...(isNum(e.completedAt) ? { completedAt: e.completedAt } : {}) };
    }
  }
  const kql: StudyState['kql'] = {};
  if (isRecord(parsed.kql)) {
    for (const [id, e] of Object.entries(parsed.kql)) {
      if (!isRecord(e)) continue;
      kql[id] = {
        lastQuery: isStr(e.lastQuery) ? clip(e.lastQuery, 5000) : '',
        ...(isNum(e.solvedAt) ? { solvedAt: e.solvedAt } : {}),
      };
    }
  }
  const flashcards: StudyState['flashcards'] = {};
  if (isRecord(parsed.flashcards)) {
    for (const [id, e] of Object.entries(parsed.flashcards)) {
      if (e === 'know' || e === 'review') flashcards[id] = e;
    }
  }
  let lastLocation: StudyState['lastLocation'] = null;
  if (isRecord(parsed.lastLocation)) {
    const href = safeHref(parsed.lastLocation.href);
    if (href && isStr(parsed.lastLocation.label)) {
      lastLocation = { href, label: clip(parsed.lastLocation.label, 200) };
    }
  }
  return {
    schemaVersion: 1,
    contentVersion,
    lessons: sanitizeLessons(parsed.lessons),
    questions: sanitizeQuestions(parsed.questions),
    attempts: sanitizeAttempts(parsed.attempts),
    annotations: sanitizeAnnotations(parsed.annotations),
    bookmarks: sanitizeBookmarks(parsed.bookmarks),
    labs,
    kql,
    flashcards,
    activity: sanitizeActivity(parsed.activity),
    lastLocation,
    prefs: sanitizePrefs(parsed.prefs),
  };
}

export function loadState(contentVersion: string): StudyState {
  if (typeof window === 'undefined') return emptyState(contentVersion);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState(contentVersion);
    return sanitizeState(JSON.parse(raw), contentVersion);
  } catch {
    return emptyState(contentVersion);
  }
}

export function saveState(state: StudyState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem(THEME_KEY, state.prefs.theme);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Backup and restore                                                  */
/* ------------------------------------------------------------------ */

export const BACKUP_KIND = 'sc200-study-backup';
export const MAX_BACKUP_BYTES = 5_000_000;

export function exportBackup(state: StudyState): string {
  return JSON.stringify({ kind: BACKUP_KIND, exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importBackup(
  text: string,
  contentVersion: string,
): { ok: true; state: StudyState } | { ok: false; error: string } {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, error: 'The file is too large to be a backup from this app.' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }
  if (!isRecord(parsed) || parsed.kind !== BACKUP_KIND || !isRecord(parsed.state)) {
    return { ok: false, error: 'The file is not an SC-200 study backup.' };
  }
  return { ok: true, state: sanitizeState(parsed.state, contentVersion) };
}

/* ------------------------------------------------------------------ */
/* Pure state transitions                                              */
/* ------------------------------------------------------------------ */

const lessonEntry = (s: StudyState, id: string): LessonProgress => s.lessons[id] ?? { topicsSeen: [], checks: [] };

export function markTopicSeen(s: StudyState, lessonId: string, topicId: string): StudyState {
  const e = lessonEntry(s, lessonId);
  if (e.topicsSeen.includes(topicId) && e.lastTopic === topicId) return s;
  return {
    ...s,
    lessons: {
      ...s.lessons,
      [lessonId]: {
        ...e,
        lastTopic: topicId,
        topicsSeen: e.topicsSeen.includes(topicId) ? e.topicsSeen : [...e.topicsSeen, topicId],
      },
    },
  };
}

export function setLessonComplete(s: StudyState, lessonId: string, complete: boolean, now: number): StudyState {
  const e = lessonEntry(s, lessonId);
  const next: LessonProgress = { ...e };
  if (complete) next.completedAt = now;
  else delete next.completedAt;
  return { ...s, lessons: { ...s.lessons, [lessonId]: next } };
}

export function recordCheck(s: StudyState, lessonId: string, score: number, total: number, now: number): StudyState {
  const e = lessonEntry(s, lessonId);
  return {
    ...s,
    lessons: { ...s.lessons, [lessonId]: { ...e, checks: [...e.checks, { score, total, at: now }].slice(-20) } },
  };
}

export function recordAnswer(s: StudyState, questionId: string, correct: boolean, now: number): StudyState {
  const e = s.questions[questionId] ?? { history: [] };
  return {
    ...s,
    questions: { ...s.questions, [questionId]: { ...e, history: [...e.history, { correct, at: now }].slice(-20) } },
  };
}

export function toggleFlag(s: StudyState, questionId: string): StudyState {
  const e = s.questions[questionId] ?? { history: [] };
  return { ...s, questions: { ...s.questions, [questionId]: { ...e, flagged: !e.flagged } } };
}

export function setConfidence(s: StudyState, questionId: string, confidence: 'low' | 'medium' | 'high'): StudyState {
  const e = s.questions[questionId] ?? { history: [] };
  return { ...s, questions: { ...s.questions, [questionId]: { ...e, confidence } } };
}

export function addAttempt(s: StudyState, attempt: ExamAttempt): StudyState {
  return { ...s, attempts: [attempt, ...s.attempts].slice(0, 50) };
}

export function upsertAnnotation(s: StudyState, a: Annotation): StudyState {
  const exists = s.annotations.some((x) => x.id === a.id);
  return {
    ...s,
    annotations: exists ? s.annotations.map((x) => (x.id === a.id ? a : x)) : [...s.annotations, a],
  };
}

export function removeAnnotation(s: StudyState, id: string): StudyState {
  return { ...s, annotations: s.annotations.filter((x) => x.id !== id) };
}

export function toggleBookmark(s: StudyState, b: Bookmark): StudyState {
  const exists = s.bookmarks.some((x) => x.kind === b.kind && x.id === b.id);
  return {
    ...s,
    bookmarks: exists ? s.bookmarks.filter((x) => !(x.kind === b.kind && x.id === b.id)) : [b, ...s.bookmarks],
  };
}

export const isBookmarked = (s: StudyState, kind: Bookmark['kind'], id: string): boolean =>
  s.bookmarks.some((x) => x.kind === kind && x.id === id);

export function toggleLabStep(s: StudyState, labId: string, stepId: string, totalSteps: number, now: number): StudyState {
  const e = s.labs[labId] ?? { stepsDone: [] };
  const stepsDone = e.stepsDone.includes(stepId) ? e.stepsDone.filter((x) => x !== stepId) : [...e.stepsDone, stepId];
  const next: { stepsDone: string[]; completedAt?: number } = { stepsDone };
  if (stepsDone.length >= totalSteps) next.completedAt = e.completedAt ?? now;
  return { ...s, labs: { ...s.labs, [labId]: next } };
}

export function recordKql(s: StudyState, exerciseId: string, query: string, solved: boolean, now: number): StudyState {
  const e = s.kql[exerciseId];
  const next: { solvedAt?: number; lastQuery: string } = { lastQuery: query };
  const solvedAt = e?.solvedAt ?? (solved ? now : undefined);
  if (solvedAt !== undefined) next.solvedAt = solvedAt;
  return { ...s, kql: { ...s.kql, [exerciseId]: next } };
}

export function setFlashcard(s: StudyState, cardId: string, v: 'know' | 'review'): StudyState {
  return { ...s, flashcards: { ...s.flashcards, [cardId]: v } };
}

export function logActivity(s: StudyState, label: string, href: string, now: number): StudyState {
  const last = s.activity[0];
  const activity = last && last.href === href && last.label === label
    ? [{ ...last, at: now }, ...s.activity.slice(1)]
    : [{ at: now, label, href }, ...s.activity].slice(0, 30);
  return { ...s, activity, lastLocation: { href, label } };
}

export function setPrefs(s: StudyState, prefs: Partial<Preferences>): StudyState {
  return { ...s, prefs: sanitizePrefs({ ...s.prefs, ...prefs }) };
}
