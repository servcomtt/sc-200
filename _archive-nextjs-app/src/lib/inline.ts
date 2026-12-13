import type { Annotation, HighlightColor } from './types';

/**
 * Lesson text uses two inline marks only: `code` and **bold**. It is parsed
 * into runs and rendered as React text nodes, so content can never inject HTML.
 */
export interface Run {
  text: string;
  code?: boolean;
  bold?: boolean;
}

export function parseInline(src: string): Run[] {
  const runs: Run[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) runs.push({ text: src.slice(last, m.index) });
    if (m[1] !== undefined) runs.push({ text: m[1], code: true });
    else if (m[2] !== undefined) runs.push({ text: m[2], bold: true });
    last = m.index + m[0].length;
  }
  if (last < src.length) runs.push({ text: src.slice(last) });
  return runs;
}

/** The text a reader sees, with inline marks removed. Offsets refer to this. */
export const plainText = (src: string): string => parseInline(src).map((r) => r.text).join('');

export interface Segment extends Run {
  annotationId?: string;
  color?: HighlightColor;
  hasNote?: boolean;
}

export interface ResolvedRange {
  id: string;
  start: number;
  end: number;
  color: HighlightColor;
  hasNote: boolean;
}

/**
 * Find where an annotation sits in the current text. If the stored offsets no
 * longer match the quote (the lesson was edited), fall back to searching for
 * the quote; if it is gone the annotation is reported as orphaned (null).
 */
export function resolveAnnotation(text: string, a: Pick<Annotation, 'start' | 'end' | 'quote'>): { start: number; end: number } | null {
  if (text.slice(a.start, a.end) === a.quote) return { start: a.start, end: a.end };
  const at = text.indexOf(a.quote);
  if (at === -1 || a.quote.length === 0) return null;
  return { start: at, end: at + a.quote.length };
}

/** Split runs at highlight boundaries. Overlaps resolve to the earliest-starting range. */
export function applyHighlights(runs: Run[], ranges: ResolvedRange[]): Segment[] {
  if (ranges.length === 0) return runs;
  const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end);
  const cuts = new Set<number>();
  for (const r of sorted) {
    cuts.add(r.start);
    cuts.add(r.end);
  }
  const out: Segment[] = [];
  let pos = 0;
  for (const run of runs) {
    const runEnd = pos + run.text.length;
    const points = [pos, ...[...cuts].filter((c) => c > pos && c < runEnd).sort((a, b) => a - b), runEnd];
    for (let i = 0; i < points.length - 1; i++) {
      const s = points[i]!;
      const e = points[i + 1]!;
      if (e <= s) continue;
      const hit = sorted.find((r) => r.start <= s && r.end >= e);
      const seg: Segment = { ...run, text: run.text.slice(s - pos, e - pos) };
      if (hit) {
        seg.annotationId = hit.id;
        seg.color = hit.color;
        seg.hasNote = hit.hasNote;
      }
      out.push(seg);
    }
    pos = runEnd;
  }
  return out;
}

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${rand}`;
}

/** Markdown export of all notes and highlights, grouped by lesson. */
export function exportNotesMarkdown(
  annotations: Annotation[],
  lessonTitle: (lessonId: string) => string,
): string {
  const byLesson = new Map<string, Annotation[]>();
  for (const a of annotations) {
    const list = byLesson.get(a.lessonId) ?? [];
    list.push(a);
    byLesson.set(a.lessonId, list);
  }
  const lines: string[] = ['# SC-200 study notes', ''];
  for (const [lessonId, list] of byLesson) {
    lines.push(`## ${lessonTitle(lessonId)}`, '');
    for (const a of list.sort((x, y) => x.createdAt - y.createdAt)) {
      lines.push(`> ${a.quote.replace(/\s+/g, ' ')}`, '');
      if (a.note.trim()) lines.push(a.note.trim(), '');
      lines.push(`_${a.color} highlight_`, '');
    }
  }
  return lines.join('\n');
}
