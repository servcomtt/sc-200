'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { newId } from '@/lib/inline';
import { removeAnnotation, upsertAnnotation } from '@/lib/storage';
import type { Annotation, HighlightColor } from '@/lib/types';
import { useStudy } from './StudyProvider';

export const COLORS: HighlightColor[] = ['yellow', 'green', 'blue', 'pink'];

interface Pending {
  anchorId: string;
  start: number;
  end: number;
  quote: string;
}

function newAnnotation(lessonId: string, pending: Pending, color: HighlightColor): Annotation {
  const now = Date.now();
  return { id: newId('ann'), lessonId, ...pending, color, note: '', createdAt: now, updatedAt: now };
}

/** Read the current text selection as an offset range inside one highlight target. */
function captureSelection(container: HTMLElement): Pending | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  const elementOf = (n: Node) => (n.nodeType === Node.ELEMENT_NODE ? (n as Element) : n.parentElement);
  const anchor = elementOf(range.startContainer)?.closest('[data-anchor]');
  if (!anchor || !container.contains(anchor)) return null;
  const text = anchor.textContent ?? '';
  const before = document.createRange();
  before.selectNodeContents(anchor);
  before.setEnd(range.startContainer, range.startOffset);
  const start = before.toString().length;
  let end = text.length;
  if (anchor.contains(range.endContainer)) {
    const upTo = document.createRange();
    upTo.selectNodeContents(anchor);
    upTo.setEnd(range.endContainer, range.endOffset);
    end = upTo.toString().length;
  }
  const quote = text.slice(start, end);
  const anchorId = anchor.getAttribute('data-anchor');
  if (!anchorId || !quote.trim()) return null;
  return { anchorId, start, end, quote };
}

/**
 * Highlighting and notes for one lesson. Wrap the lesson content in an element
 * that receives `containerProps`; render `ui` once anywhere on the page.
 */
export function useAnnotations(lessonId: string) {
  const { state, update } = useStudy();
  const containerRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const onSelect = useCallback(() => {
    // Let the browser finish updating the selection first.
    window.setTimeout(() => {
      if (containerRef.current) setPending(captureSelection(containerRef.current));
    }, 0);
  }, []);

  const create = (color: HighlightColor, thenEdit: boolean) => {
    if (!pending) return;
    const a: Annotation = newAnnotation(lessonId, pending, color);
    update((s) => upsertAnnotation(s, a));
    window.getSelection()?.removeAllRanges();
    setPending(null);
    if (thenEdit) setEditingId(a.id);
  };

  const editing = state.annotations.find((a) => a.id === editingId) ?? null;

  const ui = (
    <>
      {pending ? (
        <div className="selection-bar" role="toolbar" aria-label="Highlight the selected text">
          <span className="small">Highlight:</span>
          {COLORS.map((c) => (
            <button key={c} type="button" className="icon-button" onClick={() => create(c, false)} aria-label={`Highlight in ${c}`}>
              <span className={`swatch swatch-${c}`} />
            </button>
          ))}
          <button type="button" className="button" onClick={() => create('yellow', true)}>
            Add note
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              window.getSelection()?.removeAllRanges();
              setPending(null);
            }}
          >
            Cancel
          </button>
        </div>
      ) : null}
      {editing ? <AnnotationDialog key={editing.id} annotation={editing} onClose={() => setEditingId(null)} /> : null}
    </>
  );

  return {
    annotations: state.annotations.filter((a) => a.lessonId === lessonId),
    open: setEditingId,
    containerProps: { ref: containerRef, onMouseUp: onSelect, onKeyUp: onSelect, onTouchEnd: onSelect },
    ui,
  };
}

export function AnnotationDialog({ annotation, onClose }: { annotation: Annotation; onClose: () => void }) {
  const { update } = useStudy();
  const ref = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState(annotation.note);
  const [color, setColor] = useState<HighlightColor>(annotation.color);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const save = () => {
    update((s) => upsertAnnotation(s, { ...annotation, note, color, updatedAt: Date.now() }));
    onClose();
  };

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="ann-title">
      <h2 id="ann-title" style={{ marginTop: 0 }}>
        Highlight and note
      </h2>
      <blockquote>{annotation.quote}</blockquote>
      <fieldset>
        <legend>Highlight colour</legend>
        <div className="button-row">
          {COLORS.map((c) => (
            <label key={c} className="field-inline" style={{ fontWeight: 400 }}>
              <input type="radio" name="ann-color" checked={color === c} onChange={() => setColor(c)} />
              <span className={`swatch swatch-${c}`} aria-hidden="true" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="ann-note">Note</label>
        <textarea id="ann-note" value={note} maxLength={5000} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={save}>
          Save
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={() => {
            update((s) => removeAnnotation(s, annotation.id));
            onClose();
          }}
        >
          Delete highlight
        </button>
        <button type="button" className="button button-quiet" onClick={onClose}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
