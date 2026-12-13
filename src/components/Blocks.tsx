'use client';

import { createContext, useContext, useState } from 'react';
import { applyHighlights, parseInline, plainText, resolveAnnotation, type ResolvedRange } from '@/lib/inline';
import { highlightKql } from '@/lib/kql/highlight';
import type { Annotation, Block, CodeLang } from '@/lib/types';

interface AnnotationCtx {
  annotations: Annotation[];
  onOpen: (id: string) => void;
}

/** Supplied by LessonView. Without it, text renders with no highlights. */
export const AnnotationContext = createContext<AnnotationCtx | null>(null);

/**
 * Renders lesson text as React text nodes (never HTML). When `anchor` is set
 * the element is a highlight target: its text content equals plainText(text),
 * which is what stored highlight offsets refer to.
 */
export function RichText({ text, anchor, as: Tag = 'span', className }: { text: string; anchor?: string; as?: 'span' | 'p' | 'li' | 'td' | 'h4' | 'div'; className?: string }) {
  const ctx = useContext(AnnotationContext);
  const runs = parseInline(text);
  let segments = runs as ReturnType<typeof applyHighlights>;
  if (ctx && anchor) {
    const plain = plainText(text);
    const ranges: ResolvedRange[] = [];
    for (const a of ctx.annotations) {
      if (a.anchorId !== anchor) continue;
      const at = resolveAnnotation(plain, a);
      if (at) ranges.push({ id: a.id, ...at, color: a.color, hasNote: a.note.trim().length > 0 });
    }
    segments = applyHighlights(runs, ranges);
  }
  return (
    <Tag className={className} data-anchor={anchor}>
      {segments.map((s, i) => {
        let node: React.ReactNode = s.text;
        if (s.code) node = <code>{s.text}</code>;
        else if (s.bold) node = <strong>{s.text}</strong>;
        if (s.annotationId && ctx) {
          const id = s.annotationId;
          return (
            <mark
              key={i}
              className={`hl hl-${s.color}${s.hasNote ? ' hl-note' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${s.hasNote ? 'Highlighted passage with note' : 'Highlighted passage'}: ${s.text}`}
              onClick={() => ctx.onOpen(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  ctx.onOpen(id);
                }
              }}
            >
              {node}
            </mark>
          );
        }
        return <span key={i}>{node}</span>;
      })}
    </Tag>
  );
}

const LANG_LABEL: Record<CodeLang, string> = {
  kql: 'KQL',
  powershell: 'PowerShell',
  azurecli: 'Azure CLI',
  json: 'JSON',
  bash: 'Shell',
  text: 'Text',
};

export function CodeBlock({ lang, code, caption }: { lang: CodeLang; code: string; caption?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <figure className="code">
      <div className="code-head">
        <span>{LANG_LABEL[lang]}</span>
        <button type="button" className="button button-quiet" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
          <span className="sr-only"> {LANG_LABEL[lang]} code</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={`${LANG_LABEL[lang]} code`}>
        <code>
          {lang === 'kql'
            ? highlightKql(code).map((t, i) => (
                <span key={i} className={t.cls === 'plain' || t.cls === 'op' ? undefined : `tok-${t.cls}`}>
                  {t.text}
                </span>
              ))
            : code}
        </code>
      </pre>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

const NOTE_LABEL = { info: 'Note', warning: 'Caution', exam: 'Exam focus' } as const;

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b) => {
        switch (b.type) {
          case 'p':
            return <RichText key={b.id} as="p" text={b.text} anchor={b.id} />;
          case 'h':
            return <RichText key={b.id} as="h4" text={b.text} />;
          case 'list': {
            const List = b.ordered ? 'ol' : 'ul';
            return (
              <List key={b.id}>
                {b.items.map((item, i) => (
                  <RichText key={i} as="li" text={item} anchor={`${b.id}.${i}`} />
                ))}
              </List>
            );
          }
          case 'code':
            return <CodeBlock key={b.id} lang={b.lang} code={b.code} caption={b.caption} />;
          case 'table':
            return (
              <div key={b.id} className="table-wrap" tabIndex={0} role="region" aria-label="Comparison table">
                <table>
                  <thead>
                    <tr>
                      {b.headers.map((h, i) => (
                        <th key={i} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <RichText key={c} as="td" text={cell} anchor={`${b.id}.r${r}c${c}`} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'note':
            return (
              <div key={b.id} className={`callout${b.tone === 'warning' ? ' callout-warning' : b.tone === 'exam' ? ' callout-exam' : ''}`}>
                <span className="callout-label">{NOTE_LABEL[b.tone]}</span>
                <RichText text={b.text} anchor={b.id} />
              </div>
            );
        }
      })}
    </>
  );
}
