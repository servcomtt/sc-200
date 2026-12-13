/* ------------------------------------------------------------------ */
/* Course structure                                                    */
/* ------------------------------------------------------------------ */

export interface Bullet {
  id: string;
  text: string;
}

export interface ObjectiveGroup {
  id: string;
  title: string;
  bullets: Bullet[];
}

export interface Domain {
  id: string;
  title: string;
  weight: string;
  weightMin: number;
  weightMax: number;
  groups: ObjectiveGroup[];
}

export interface CourseManifest {
  id: string;
  title: string;
  shortTitle: string;
  provider: string;
  examCode: string;
  description: string;
  accent: string;
  contentVersion: string;
  studyGuide: { title: string; url: string; skillsMeasuredAsOf: string; retrievedOn: string };
  features: { labs: boolean; kql: boolean; assistant: boolean };
  domains: Domain[];
}

/* ------------------------------------------------------------------ */
/* Lesson content                                                      */
/* ------------------------------------------------------------------ */

export type CodeLang = 'kql' | 'powershell' | 'azurecli' | 'json' | 'bash' | 'text';

/**
 * Every block has an id that is stable across content updates. Highlights and
 * notes are anchored to it, so ids must never be renumbered once published.
 */
export type Block =
  | { id: string; type: 'p'; text: string }
  | { id: string; type: 'h'; text: string }
  | { id: string; type: 'list'; ordered?: boolean; items: string[] }
  | { id: string; type: 'code'; lang: CodeLang; code: string; caption?: string }
  | { id: string; type: 'table'; headers: string[]; rows: string[][] }
  | { id: string; type: 'note'; tone: 'info' | 'warning' | 'exam'; text: string };

export interface SourceRef {
  id: string;
  title: string;
  url: string;
  verifiedOn: string;
  /**
   * How the source was checked. 'mcp' = content retrieved through the Microsoft
   * Learn MCP connector and the course's claims compared against it. 'link' =
   * an official Learn URL confirmed to resolve, used as further reading only.
   */
  method: 'mcp' | 'link';
}

export interface Topic {
  id: string;
  title: string;
  /** Study-guide bullets this topic teaches. */
  bullets: string[];
  /** Source registry ids that the claims in this topic were checked against. */
  sources: string[];
  blocks: Block[];
}

export interface Diagram {
  title: string;
  /** Always an original illustration unless an attribution is supplied. */
  origin: 'original';
  caption: string;
  steps: { label: string; detail: string }[];
  sources: string[];
}

export interface Scenario {
  id: string;
  title: string;
  situation: string;
  question: string;
  answer: string;
  bullets: string[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  bullet: string;
}

export interface Mistake {
  id: string;
  problem: string;
  cause: string;
  fix: string;
}

export interface Lesson {
  id: string;
  groupId: string;
  title: string;
  /** Bullets covered, in study-guide order. */
  bullets: string[];
  verifiedOn: string;
  minutes: number;
  overview: Block[];
  objectives: string[];
  prerequisites: string[];
  topics: Topic[];
  implementation: Block[];
  socExample: Block[];
  diagram: Diagram;
  mistakes: Mistake[];
  examConsiderations: string[];
  scenarios: Scenario[];
  flashcards: Flashcard[];
  knowledgeCheck: Question[];
  summary: string[];
  references: string[];
  labs: string[];
  /** Product changes newer than the study guide, kept separate from objectives. */
  laterChanges?: string[];
}

/* ------------------------------------------------------------------ */
/* Questions                                                           */
/* ------------------------------------------------------------------ */

export type QuestionFormat = 'scenario' | 'case-study' | 'config' | 'kql';

interface QuestionBase {
  id: string;
  bullet: string;
  stem: string;
  /** Optional exhibit: a KQL query, configuration or log excerpt. */
  exhibit?: { lang: CodeLang; code: string };
  explanation: string;
  refs: string[];
  formats?: QuestionFormat[];
  caseId?: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  /** Why this option is right or wrong. */
  why: string;
}

export interface ChoiceQuestion extends QuestionBase {
  kind: 'single' | 'multi';
  options: ChoiceOption[];
  correct: string[];
}

export interface MatchQuestion extends QuestionBase {
  kind: 'match';
  left: { id: string; text: string }[];
  right: { id: string; text: string }[];
  /** left id -> right id */
  pairs: Record<string, string>;
}

export interface OrderQuestion extends QuestionBase {
  kind: 'order';
  items: { id: string; text: string }[];
  correctOrder: string[];
}

export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion;

export interface CaseStudy {
  id: string;
  title: string;
  body: string[];
}

/** A learner's response; shape depends on question kind. */
export type Response =
  | { kind: 'choice'; selected: string[] }
  | { kind: 'match'; pairs: Record<string, string> }
  | { kind: 'order'; order: string[] };

/* ------------------------------------------------------------------ */
/* Labs                                                                */
/* ------------------------------------------------------------------ */

export interface LabStep {
  id: string;
  title: string;
  blocks: Block[];
  expected: string;
}

export interface Lab {
  id: string;
  title: string;
  bullets: string[];
  /** 'live' needs a real tenant; 'simulation' runs entirely on synthetic data in this app. */
  mode: 'live' | 'simulation';
  minutes: number;
  objective: string;
  scenario: string;
  prerequisites: string[];
  licensing: string[];
  setup: Block[];
  steps: LabStep[];
  validation: string[];
  troubleshooting: Mistake[];
  cleanup: string[];
  refs: string[];
  /** KQL exercise ids to run in the simulator as part of this lab. */
  kqlExercises?: string[];
}

/* ------------------------------------------------------------------ */
/* KQL practice                                                        */
/* ------------------------------------------------------------------ */

export interface KqlExercise {
  id: string;
  title: string;
  level: 1 | 2 | 3;
  operators: string[];
  bullet: string;
  prompt: string;
  starter: string;
  solution: string;
  explanation: string;
  /** When true, row order matters when comparing with the solution. */
  ordered?: boolean;
  refs: string[];
}

export interface KqlExample {
  id: string;
  title: string;
  operator: string;
  query: string;
  explanation: string;
  refs: string[];
}

/* ------------------------------------------------------------------ */
/* Learner state                                                       */
/* ------------------------------------------------------------------ */

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

export interface Annotation {
  id: string;
  lessonId: string;
  /** Block (or block item) id the passage lives in. */
  anchorId: string;
  start: number;
  end: number;
  /** The highlighted text; used to re-find the passage if the block changes. */
  quote: string;
  color: HighlightColor;
  note: string;
  createdAt: number;
  updatedAt: number;
}

export interface Bookmark {
  kind: 'lesson' | 'topic' | 'lab' | 'kql';
  id: string;
  title: string;
  href: string;
  at: number;
  /** Saved query text for kind 'kql'. */
  query?: string;
}

export interface QuestionProgress {
  history: { correct: boolean; at: number }[];
  flagged?: boolean;
  confidence?: 'low' | 'medium' | 'high';
}

export interface AttemptResult {
  questionId: string;
  bullet: string;
  correct: boolean;
  response: Response | null;
}

export interface ExamAttempt {
  id: string;
  mode: 'study' | 'timed';
  label: string;
  score: number;
  total: number;
  percent: number;
  finishedAt: number;
  timeUsedSeconds: number;
  results: AttemptResult[];
}

export interface LessonProgress {
  topicsSeen: string[];
  lastTopic?: string;
  completedAt?: number;
  checks: { score: number; total: number; at: number }[];
}

export interface Activity {
  at: number;
  label: string;
  href: string;
}

export interface Preferences {
  theme: 'system' | 'light' | 'dark';
  textSize: 'normal' | 'large';
  focusMode: boolean;
  assistantEnabled: boolean;
  assistantUrl: string;
  assistantModel: string;
}

export interface StudyState {
  schemaVersion: 1;
  contentVersion: string;
  lessons: Record<string, LessonProgress>;
  questions: Record<string, QuestionProgress>;
  attempts: ExamAttempt[];
  annotations: Annotation[];
  bookmarks: Bookmark[];
  labs: Record<string, { stepsDone: string[]; completedAt?: number }>;
  kql: Record<string, { solvedAt?: number; lastQuery: string }>;
  flashcards: Record<string, 'know' | 'review'>;
  activity: Activity[];
  lastLocation: { href: string; label: string } | null;
  prefs: Preferences;
}
