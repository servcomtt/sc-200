import { caseStudies, course, examBank, kqlExamples, kqlExercises, labs, lessons, sources } from '@/content';
import type { Bullet, Domain, Lab, Lesson, ObjectiveGroup, Question, SourceRef, StudyState } from './types';
import { percent } from './scoring';

export { caseStudies, course, kqlExamples, kqlExercises, labs, lessons };

const bulletIndex = new Map<string, { bullet: Bullet; group: ObjectiveGroup; domain: Domain }>();
for (const domain of course.domains) {
  for (const group of domain.groups) {
    for (const bullet of group.bullets) bulletIndex.set(bullet.id, { bullet, group, domain });
  }
}

export const allBullets: Bullet[] = [...bulletIndex.values()].map((b) => b.bullet);
export const bulletText = (id: string): string => bulletIndex.get(id)?.bullet.text ?? id;
export const bulletInfo = (id: string) => bulletIndex.get(id);

/** Lessons in study-guide order: by the position of their first bullet. */
const bulletOrder = new Map(allBullets.map((b, i) => [b.id, i]));
export const orderedLessons: Lesson[] = [...lessons].sort(
  (a, b) => (bulletOrder.get(a.bullets[0] ?? '') ?? 0) - (bulletOrder.get(b.bullets[0] ?? '') ?? 0),
);

export const getLesson = (id: string): Lesson | undefined => lessons.find((l) => l.id === id);
export const getLab = (id: string): Lab | undefined => labs.find((l) => l.id === id);
export const lessonsInGroup = (groupId: string): Lesson[] => orderedLessons.filter((l) => l.groupId === groupId);
export const lessonsInDomain = (domainId: string): Lesson[] => orderedLessons.filter((l) => l.groupId.startsWith(`${domainId}.`));
export const lessonForBullet = (bullet: string): Lesson | undefined => orderedLessons.find((l) => l.bullets.includes(bullet));
export const lessonHref = (lessonId: string, tab?: string, topicId?: string): string =>
  `/learn/${lessonId}/${tab ? `#${tab}${topicId ? `/${topicId}` : ''}` : ''}`;

export const getSource = (id: string): SourceRef | undefined => sources.find((s) => s.id === id);
export const getSources = (ids: string[]): SourceRef[] =>
  ids.map(getSource).filter((s): s is SourceRef => s !== undefined);

/** Every assessable question: lesson knowledge checks plus the exam-only bank. */
export const allQuestions: Question[] = [...orderedLessons.flatMap((l) => l.knowledgeCheck), ...examBank];
const questionIndex = new Map(allQuestions.map((q) => [q.id, q]));
export const getQuestion = (id: string): Question | undefined => questionIndex.get(id);
export const questionBullet = (id: string): string | undefined => questionIndex.get(id)?.bullet;
export const getCase = (id: string) => caseStudies.find((c) => c.id === id);

/* ------------------------------------------------------------------ */
/* Progress derived from learner state                                 */
/* ------------------------------------------------------------------ */

export const isLessonComplete = (state: StudyState, lessonId: string): boolean =>
  state.lessons[lessonId]?.completedAt !== undefined;

export function progressOf(state: StudyState, list: Lesson[]): { done: number; total: number; percent: number } {
  const done = list.filter((l) => isLessonComplete(state, l.id)).length;
  return { done, total: list.length, percent: percent(done, list.length) };
}

/** The first lesson, in study-guide order, that is not yet complete. */
export const nextLesson = (state: StudyState): Lesson | undefined =>
  orderedLessons.find((l) => !isLessonComplete(state, l.id));

export function checkAverage(state: StudyState): { percent: number; attempts: number } {
  let score = 0;
  let total = 0;
  let attempts = 0;
  for (const l of Object.values(state.lessons)) {
    const last = l.checks[l.checks.length - 1];
    if (!last) continue;
    attempts += l.checks.length;
    score += last.score;
    total += last.total;
  }
  return { percent: percent(score, total), attempts };
}
