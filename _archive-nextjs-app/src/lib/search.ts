import { plainText } from './inline';
import type { Annotation, Block, CourseManifest, KqlExercise, Lab, Lesson } from './types';

export type SearchType = 'lesson' | 'topic' | 'objective' | 'kql' | 'lab' | 'note';

export interface SearchDoc {
  type: SearchType;
  domain: string;
  title: string;
  context: string;
  text: string;
  href: string;
}

export const SEARCH_TYPE_LABEL: Record<SearchType, string> = {
  lesson: 'Lesson',
  topic: 'Topic',
  objective: 'Objective',
  kql: 'KQL example',
  lab: 'Lab',
  note: 'My notes',
};

const textOf = (blocks: Block[]): string =>
  blocks
    .map((b) => {
      if (b.type === 'p' || b.type === 'h' || b.type === 'note') return plainText(b.text);
      if (b.type === 'list') return b.items.map(plainText).join(' ');
      if (b.type === 'table') return [...b.headers, ...b.rows.flat().map(plainText)].join(' ');
      return b.code;
    })
    .join(' ');

const kqlBlocks = (blocks: Block[]) => blocks.filter((b): b is Extract<Block, { type: 'code' }> => b.type === 'code' && b.lang === 'kql');

/** Build the static part of the index (everything except the learner's notes). */
export function buildIndex(course: CourseManifest, lessons: Lesson[], labs: Lab[], exercises: KqlExercise[]): SearchDoc[] {
  const docs: SearchDoc[] = [];
  const lessonOf = (bullet: string) => lessons.find((l) => l.bullets.includes(bullet));
  for (const d of course.domains) {
    for (const g of d.groups) {
      for (const b of g.bullets) {
        const l = lessonOf(b.id);
        docs.push({ type: 'objective', domain: d.id, title: b.text, context: g.title, text: b.text, href: l ? `/learn/${l.id}/#topics` : '/learn/' });
      }
    }
  }
  for (const l of lessons) {
    const domain = l.groupId.split('.')[0] ?? '';
    docs.push({
      type: 'lesson',
      domain,
      title: l.title,
      context: 'Lesson overview and summary',
      text: [l.title, textOf(l.overview), l.objectives.map(plainText).join(' '), l.summary.map(plainText).join(' '), l.examConsiderations.map(plainText).join(' ')].join(' '),
      href: `/learn/${l.id}/`,
    });
    for (const t of l.topics) {
      docs.push({ type: 'topic', domain, title: t.title, context: l.title, text: `${t.title} ${textOf(t.blocks)}`, href: `/learn/${l.id}/#topics/${t.id}` });
      for (const c of kqlBlocks(t.blocks)) {
        docs.push({ type: 'kql', domain, title: c.caption ?? `KQL in ${t.title}`, context: l.title, text: `${c.caption ?? ''} ${c.code}`, href: `/learn/${l.id}/#topics/${t.id}` });
      }
    }
    docs.push({
      type: 'topic',
      domain,
      title: `${l.title}: hands-on and SOC example`,
      context: l.title,
      text: `${textOf(l.implementation)} ${textOf(l.socExample)} ${l.mistakes.map((m) => `${m.problem} ${m.cause} ${m.fix}`).map(plainText).join(' ')}`,
      href: `/learn/${l.id}/#hands-on`,
    });
    for (const c of kqlBlocks([...l.implementation, ...l.socExample])) {
      docs.push({ type: 'kql', domain, title: c.caption ?? `KQL in ${l.title}`, context: l.title, text: `${c.caption ?? ''} ${c.code}`, href: `/learn/${l.id}/#hands-on` });
    }
  }
  for (const lab of labs) {
    docs.push({
      type: 'lab',
      domain: (lab.bullets[0] ?? '').split('.')[0] ?? '',
      title: lab.title,
      context: lab.mode === 'simulation' ? 'Simulation lab' : 'Live-tenant lab',
      text: [lab.title, lab.objective, lab.scenario, ...lab.steps.map((s) => `${s.title} ${textOf(s.blocks)}`)].map(plainText).join(' '),
      href: `/labs/${lab.id}/`,
    });
  }
  for (const e of exercises) {
    docs.push({
      type: 'kql',
      domain: e.bullet.split('.')[0] ?? '',
      title: e.title,
      context: 'KQL lab exercise',
      text: `${e.title} ${plainText(e.prompt)} ${e.operators.join(' ')} ${e.solution}`,
      href: `/kql/#${e.id}`,
    });
  }
  return docs;
}

export function noteDocs(annotations: Annotation[], lessons: Lesson[]): SearchDoc[] {
  return annotations.map((a) => {
    const l = lessons.find((x) => x.id === a.lessonId);
    return {
      type: 'note' as const,
      domain: l?.groupId.split('.')[0] ?? '',
      title: a.note.trim() ? a.note.trim().slice(0, 80) : `Highlight: ${a.quote.slice(0, 80)}`,
      context: l?.title ?? 'Lesson',
      text: `${a.note} ${a.quote}`,
      href: l ? `/learn/${l.id}/#topics` : '/notes/',
    };
  });
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  snippet: string;
}

/** Every query term must appear. Title matches rank above body matches. */
export function search(docs: SearchDoc[], query: string, filters: { domain: string; type: SearchType | '' }): SearchHit[] {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 0).slice(0, 8);
  if (terms.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    if (filters.domain && doc.domain !== filters.domain) continue;
    if (filters.type && doc.type !== filters.type) continue;
    const title = doc.title.toLowerCase();
    const text = doc.text.toLowerCase();
    let score = 0;
    let ok = true;
    for (const t of terms) {
      const inTitle = title.includes(t);
      const at = text.indexOf(t);
      if (!inTitle && at === -1) {
        ok = false;
        break;
      }
      score += inTitle ? 10 : 0;
      score += at === -1 ? 0 : 1 + Math.min(4, text.split(t).length - 1);
    }
    if (!ok) continue;
    const first = text.indexOf(terms[0]!);
    const from = Math.max(0, first - 60);
    const snippet = `${from > 0 ? '…' : ''}${doc.text.slice(from, from + 180).trim()}${from + 180 < doc.text.length ? '…' : ''}`;
    hits.push({ doc, score, snippet });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 60);
}
