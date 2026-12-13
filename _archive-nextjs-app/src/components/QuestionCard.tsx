'use client';

import { bulletText, getCase, getSources, lessonForBullet, lessonHref } from '@/lib/course';
import { isCorrect } from '@/lib/scoring';
import type { Question, Response } from '@/lib/types';
import { CodeBlock, RichText } from './Blocks';
import { Icon } from './ui';

interface Props {
  question: Question;
  response: Response | null;
  onChange: (r: Response) => void;
  /** When true the answer is locked and feedback is shown. */
  revealed: boolean;
  /** Display order of option ids (choice), right-hand ids (match) or item ids (order). */
  order: string[];
  number?: number;
}

const FORMAT_LABEL: Record<string, string> = {
  scenario: 'Scenario',
  'case-study': 'Case study',
  config: 'Configuration interpretation',
  kql: 'KQL analysis',
};

export function QuestionCard({ question: q, response, onChange, revealed, order, number }: Props) {
  const correct = revealed ? isCorrect(q, response) : false;
  const cs = q.caseId ? getCase(q.caseId) : undefined;
  const lesson = lessonForBullet(q.bullet);
  const name = `q-${q.id}`;

  let body: React.ReactNode;
  if (q.kind === 'single' || q.kind === 'multi') {
    const selected = response?.kind === 'choice' ? response.selected : [];
    const opts = order.map((id) => q.options.find((o) => o.id === id)).filter((o) => o !== undefined);
    body = (
      <fieldset>
        <legend>{q.kind === 'single' ? 'Choose one answer' : `Choose ${q.correct.length} answers`}</legend>
        <ul className="options">
          {opts.map((o) => {
            const isSel = selected.includes(o.id);
            const isRight = q.correct.includes(o.id);
            const cls = revealed ? (isRight ? ' option-correct' : isSel ? ' option-wrong' : '') : '';
            return (
              <li key={o.id}>
                <label className={`option${cls}`}>
                  <input
                    type={q.kind === 'single' ? 'radio' : 'checkbox'}
                    name={name}
                    checked={isSel}
                    disabled={revealed}
                    onChange={() => {
                      if (q.kind === 'single') onChange({ kind: 'choice', selected: [o.id] });
                      else onChange({ kind: 'choice', selected: isSel ? selected.filter((x) => x !== o.id) : [...selected, o.id] });
                    }}
                  />
                  <span>
                    <RichText text={o.text} />
                    {revealed ? (
                      <span className="option-why" style={{ display: 'block' }}>
                        <strong>{isRight ? 'Correct. ' : isSel ? 'Your answer, incorrect. ' : 'Incorrect. '}</strong>
                        <RichText text={o.why} />
                      </span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    );
  } else if (q.kind === 'match') {
    const pairs = response?.kind === 'match' ? response.pairs : {};
    const rights = order.map((id) => q.right.find((r) => r.id === id)).filter((r) => r !== undefined);
    body = (
      <fieldset>
        <legend>Match each item to the best option</legend>
        <ul className="options">
          {q.left.map((l) => {
            const chosen = pairs[l.id] ?? '';
            const ok = chosen === q.pairs[l.id];
            const answer = q.right.find((r) => r.id === q.pairs[l.id]);
            return (
              <li key={l.id} className={`match-row${revealed ? (ok ? ' option-correct' : ' option-wrong') : ''}`}>
                <label className="match-left" htmlFor={`${name}-${l.id}`} style={{ fontWeight: 400 }}>
                  <RichText text={l.text} />
                </label>
                <select
                  id={`${name}-${l.id}`}
                  value={chosen}
                  disabled={revealed}
                  onChange={(e) => onChange({ kind: 'match', pairs: { ...pairs, [l.id]: e.target.value } })}
                >
                  <option value="">Select…</option>
                  {rights.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.text}
                    </option>
                  ))}
                </select>
                {revealed ? (
                  <span className="small" style={{ flexBasis: '100%' }}>
                    <strong>{ok ? 'Correct.' : 'Incorrect.'}</strong> Answer: {answer?.text}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </fieldset>
    );
  } else if (q.kind === 'order') {
    const current = response?.kind === 'order' ? response.order : order;
    const move = (index: number, delta: number) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return;
      [next[index], next[target]] = [next[target]!, next[index]!];
      onChange({ kind: 'order', order: next });
    };
    body = (
      <fieldset>
        <legend>Put the steps in the correct order</legend>
        <ol className="options" style={{ listStyle: 'none' }}>
          {current.map((id, i) => {
            const item = q.items.find((x) => x.id === id);
            if (!item) return null;
            const ok = q.correctOrder[i] === id;
            return (
              <li key={id} className={`order-item${revealed ? (ok ? ' option-correct' : ' option-wrong') : ''}`}>
                <span className="badge">{i + 1}</span>
                <span className="order-text">
                  <RichText text={item.text} />
                </span>
                {!revealed ? (
                  <span className="button-row">
                    <button type="button" className="icon-button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move step ${i + 1} up`}>
                      <Icon name="up" />
                    </button>
                    <button type="button" className="icon-button" disabled={i === current.length - 1} onClick={() => move(i, 1)} aria-label={`Move step ${i + 1} down`}>
                      <Icon name="down" />
                    </button>
                  </span>
                ) : (
                  <span className="small">
                    <strong>{ok ? 'Correct position' : `Belongs at position ${q.correctOrder.indexOf(id) + 1}`}</strong>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </fieldset>
    );
  }

  return (
    <article className="card stack" aria-labelledby={`${name}-stem`}>
      <div className="button-row">
        {number !== undefined ? <span className="badge badge-action">Question {number}</span> : null}
        {(q.formats ?? []).map((f) => (
          <span key={f} className="badge">
            {FORMAT_LABEL[f] ?? f}
          </span>
        ))}
      </div>
      {cs ? (
        <details open={!revealed}>
          <summary>Case study: {cs.title}</summary>
          <div className="prose">
            {cs.body.map((p, i) => (
              <RichText key={i} as="p" text={p} />
            ))}
          </div>
        </details>
      ) : null}
      <div id={`${name}-stem`} className="question-stem">
        <RichText text={q.stem} />
      </div>
      {q.exhibit ? <CodeBlock lang={q.exhibit.lang} code={q.exhibit.code} caption="Exhibit" /> : null}
      {body}
      {revealed ? (
        <div className="stack" role="status" aria-live="polite">
          <p className={`verdict ${correct ? 'verdict-correct' : 'verdict-wrong'}`}>
            <Icon name={correct ? 'check' : 'cross'} />
            {correct ? 'Correct' : 'Incorrect'}
          </p>
          <div className="prose">
            <RichText as="p" text={q.explanation} />
            <p className="small muted">
              <strong>Objective:</strong> {bulletText(q.bullet)}
              {lesson ? (
                <>
                  {' · '}
                  <a href={lessonHref(lesson.id, 'topics')}>Review the lesson: {lesson.title}</a>
                </>
              ) : null}
            </p>
            {q.refs.length > 0 ? (
              <ul className="small">
                {getSources(q.refs).map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                      <span className="sr-only"> (opens Microsoft Learn in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
