'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnnotationDialog } from '@/components/Annotations';
import { useStudy } from '@/components/StudyProvider';
import { EmptyState, PageHeader, downloadText, formatDate } from '@/components/ui';
import { course, getLesson, lessonHref } from '@/lib/course';
import { exportNotesMarkdown } from '@/lib/inline';
import { removeAnnotation } from '@/lib/storage';

export default function NotesPage() {
  const { state, update } = useStudy();
  const [query, setQuery] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const lessonIds = [...new Set(state.annotations.map((a) => a.lessonId))];
  const shown = state.annotations
    .filter((a) => (!lessonId || a.lessonId === lessonId) && (!q || a.note.toLowerCase().includes(q) || a.quote.toLowerCase().includes(q)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const editing = state.annotations.find((a) => a.id === editingId) ?? null;
  const title = (id: string) => getLesson(id)?.title ?? 'Lesson no longer in the course';
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <>
      <title>{`Notes · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Notes and highlights"
        lead="Everything you highlighted or annotated in lessons. Select text in any lesson to add more."
        actions={
          <>
            <button type="button" className="button" disabled={state.annotations.length === 0} onClick={() => downloadText(`sc200-notes-${stamp}.md`, exportNotesMarkdown(state.annotations, title), 'text/markdown')}>
              Export as Markdown
            </button>
            <button type="button" className="button" disabled={state.annotations.length === 0} onClick={() => downloadText(`sc200-notes-${stamp}.json`, JSON.stringify(state.annotations, null, 2), 'application/json')}>
              Export as JSON
            </button>
          </>
        }
      />
      <div className="card grid grid-2">
        <div className="field">
          <label htmlFor="note-q">Search notes and highlighted text</label>
          <input id="note-q" type="search" value={query} maxLength={120} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="note-lesson">Lesson</label>
          <select id="note-lesson" value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
            <option value="">All lessons</option>
            {lessonIds.map((id) => (
              <option key={id} value={id}>
                {title(id)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="small muted" role="status" style={{ marginTop: 'var(--space-3)' }}>
        {shown.length} of {state.annotations.length} shown
      </p>
      {shown.length === 0 ? (
        <EmptyState title={state.annotations.length === 0 ? 'No notes or highlights yet' : 'No notes match'}>
          {state.annotations.length === 0 ? <Link href="/learn/">Open a lesson and select some text</Link> : null}
        </EmptyState>
      ) : (
        <ul className="list-plain stack">
          {shown.map((a) => (
            <li key={a.id} className="card">
              <p className="small muted">
                <Link href={lessonHref(a.lessonId, 'topics')}>{title(a.lessonId)}</Link> · {a.color} highlight · updated {formatDate(a.updatedAt)}
              </p>
              <blockquote>
                <mark className={`hl hl-${a.color}`} style={{ cursor: 'default' }}>
                  {a.quote}
                </mark>
              </blockquote>
              {a.note.trim() ? <p style={{ whiteSpace: 'pre-wrap' }}>{a.note}</p> : <p className="muted small">No note attached.</p>}
              <div className="button-row">
                <button type="button" className="button" onClick={() => setEditingId(a.id)}>
                  {a.note.trim() ? 'Edit note' : 'Add note'}
                </button>
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => {
                    if (window.confirm('Delete this highlight and its note?')) update((s) => removeAnnotation(s, a.id));
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing ? <AnnotationDialog key={editing.id} annotation={editing} onClose={() => setEditingId(null)} /> : null}
    </>
  );
}
