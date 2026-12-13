'use client';

import { useEffect, useMemo, useState } from 'react';
import { Assistant } from '@/components/Assistant';
import { RichText } from '@/components/Blocks';
import { useStudy } from '@/components/StudyProvider';
import { Badge, Icon, PageHeader } from '@/components/ui';
import { kqlDataset } from '@/content';
import { bulletText, course, getSources, kqlExamples, kqlExercises } from '@/lib/course';
import { newId } from '@/lib/inline';
import { KqlError, SUPPORTED, formatValue, loadTables, runKql, sameResult, type Table } from '@/lib/kql/engine';
import { highlightKql } from '@/lib/kql/highlight';
import { logActivity, recordKql, toggleBookmark } from '@/lib/storage';

const MAX_ROWS_SHOWN = 200;
type Outcome = { table: Table } | { error: string } | null;

function Editor({ value, onChange, onRun }: { value: string; onChange: (v: string) => void; onRun: () => void }) {
  return (
    <div className="kql-editor">
      <pre aria-hidden="true">
        <code>
          {highlightKql(value).map((t, i) => (
            <span key={i} className={t.cls === 'plain' || t.cls === 'op' ? undefined : `tok-${t.cls}`}>
              {t.text}
            </span>
          ))}
          {'\n'}
        </code>
      </pre>
      <textarea
        aria-label="KQL query editor. Press Control+Enter to run."
        value={value}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        maxLength={5000}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            onRun();
          }
        }}
      />
    </div>
  );
}

function ResultTable({ table }: { table: Table }) {
  const rows = table.rows.slice(0, MAX_ROWS_SHOWN);
  return (
    <>
      <p className="small muted" role="status">
        {table.rows.length} row{table.rows.length === 1 ? '' : 's'}
        {table.rows.length > MAX_ROWS_SHOWN ? `, showing the first ${MAX_ROWS_SHOWN}` : ''} · simulated result on synthetic data
      </p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Query result">
        <table className="result-table">
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {table.columns.map((c) => (
                  <td key={c}>{formatValue(r[c] ?? null)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function KqlPage() {
  const { state, update, ready } = useStudy();
  const tables = useMemo(() => loadTables(kqlDataset.tables), []);
  const now = useMemo(() => new Date(kqlDataset.now), []);
  const [view, setView] = useState<'exercises' | 'examples' | 'free'>('exercises');
  const [exerciseId, setExerciseId] = useState(kqlExercises[0]?.id ?? '');
  const [query, setQuery] = useState(kqlExercises[0]?.starter ?? '');
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [verdict, setVerdict] = useState<{ ok: boolean; reason: string } | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);

  const exercise = kqlExercises.find((e) => e.id === exerciseId);

  const openExercise = (id: string, saved?: string) => {
    const e = kqlExercises.find((x) => x.id === id);
    if (!e) return;
    setView('exercises');
    setExerciseId(id);
    setQuery(saved && saved.trim() ? saved : e.starter);
    setOutcome(null);
    setVerdict(null);
    setShowSolution(false);
  };

  useEffect(() => {
    if (!ready) return;
    const id = window.location.hash.replace(/^#/, '');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id && kqlExercises.some((e) => e.id === id)) openExercise(id, state.kql[id]?.lastQuery);
    update((s) => logActivity(s, 'KQL lab', '/kql/', Date.now()));
    // Run once when saved state is available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const execute = (text: string): Outcome => {
    try {
      return { table: runKql(text, tables, now) };
    } catch (e) {
      return { error: e instanceof KqlError ? e.message : 'The simulator could not run this query.' };
    }
  };

  const run = () => {
    const result = execute(query);
    setOutcome(result);
    setVerdict(null);
    if (view === 'exercises' && exercise) update((s) => recordKql(s, exercise.id, query, false, Date.now()));
  };

  const validate = () => {
    if (!exercise) return;
    const mine = execute(query);
    setOutcome(mine);
    if (!mine || 'error' in mine) {
      setVerdict({ ok: false, reason: 'The query did not run. Fix the error and try again.' });
      return;
    }
    const expected = execute(exercise.solution);
    if (!expected || 'error' in expected) {
      setVerdict({ ok: false, reason: 'The reference solution failed to run in the simulator. Please report this exercise.' });
      return;
    }
    const v = sameResult(mine.table, expected.table, exercise.ordered === true);
    setVerdict(v);
    update((s) => recordKql(s, exercise.id, query, v.ok, Date.now()));
  };

  const bookmark = () => {
    const title = window.prompt('Name this query bookmark:', view === 'exercises' && exercise ? exercise.title : 'My query');
    if (!title || !title.trim()) return;
    update((s) => toggleBookmark(s, { kind: 'kql', id: newId('kql'), title: title.trim().slice(0, 120), href: '/kql/', at: Date.now(), query }));
  };

  const saved = state.bookmarks.filter((b) => b.kind === 'kql');
  const shownExercises = kqlExercises.filter((e) => level === 0 || e.level === level);
  const solvedCount = kqlExercises.filter((e) => state.kql[e.id]?.solvedAt).length;

  return (
    <>
      <title>{`KQL lab · ${course.shortTitle} Study`}</title>
      <PageHeader title="KQL lab" lead="Practise Kusto Query Language against sample security tables." />
      <div className="callout callout-warning" style={{ marginBottom: 'var(--space-4)' }}>
        <span className="callout-label">Simulator, not Microsoft Sentinel or Defender XDR</span>
        Queries run in your browser against small synthetic tables. The simulator supports a documented subset of KQL (listed
        below) and may differ from the real Kusto engine in edge cases. No query leaves this page, and no result here is evidence
        of what a query returns in a real workspace.
      </div>

      <div className="tabs" role="tablist" aria-label="KQL lab views">
        {(
          [
            ['exercises', `Exercises (${solvedCount}/${kqlExercises.length} solved)`],
            ['examples', 'Operator examples'],
            ['free', 'Free query'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="tab"
            aria-selected={view === id}
            onClick={() => {
              setView(id);
              setOutcome(null);
              setVerdict(null);
              if (id === 'free' && view !== 'free') setQuery('SigninLogs\n| take 10');
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="kql-layout">
        <div className="stack">
          {view === 'exercises' ? (
            <section className="card" aria-labelledby="ex-list">
              <div className="page-header-row">
                <h2 id="ex-list" style={{ margin: 0 }}>
                  Exercises
                </h2>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="level" className="sr-only">
                    Difficulty
                  </label>
                  <select id="level" value={level} onChange={(e) => setLevel(Number(e.target.value) as 0 | 1 | 2 | 3)}>
                    <option value={0}>All levels</option>
                    <option value={1}>Level 1: foundations</option>
                    <option value={2}>Level 2: combining operators</option>
                    <option value={3}>Level 3: hunting</option>
                  </select>
                </div>
              </div>
              <ul className="list-plain">
                {shownExercises.map((e) => (
                  <li key={e.id} className="row">
                    <div className="row-main">
                      <button type="button" className="button button-quiet" aria-current={e.id === exerciseId ? 'true' : undefined} onClick={() => openExercise(e.id, state.kql[e.id]?.lastQuery)}>
                        {e.title}
                      </button>
                    </div>
                    <Badge>Level {e.level}</Badge>
                    {state.kql[e.id]?.solvedAt ? <Badge tone="success">Solved</Badge> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {view === 'examples' ? (
            <section className="card" aria-labelledby="examples-title">
              <h2 id="examples-title">Operator examples</h2>
              <p className="small muted">Load an example into the editor, run it, then change it.</p>
              <ul className="list-plain">
                {kqlExamples.map((x) => (
                  <li key={x.id} className="row">
                    <div className="row-main">
                      <span className="row-title">
                        <code>{x.operator}</code> · {x.title}
                      </span>
                      <RichText as="p" className="small" text={x.explanation} />
                      <p className="small">
                        {getSources(x.refs).map((s) => (
                          <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.title}
                          </a>
                        ))}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="button"
                      onClick={() => {
                        setQuery(x.query);
                        setOutcome(execute(x.query));
                      }}
                    >
                      Load and run
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="card stack" aria-labelledby="editor-title">
            <h2 id="editor-title">{view === 'exercises' && exercise ? exercise.title : 'Query editor'}</h2>
            {view === 'exercises' && exercise ? (
              <>
                <RichText as="p" text={exercise.prompt} />
                <p className="small muted">
                  Operators: {exercise.operators.join(', ')} · Objective: {bulletText(exercise.bullet)}
                </p>
              </>
            ) : null}
            <Editor value={query} onChange={setQuery} onRun={run} />
            <div className="button-row">
              <button type="button" className="button button-primary" onClick={run}>
                Run query
              </button>
              {view === 'exercises' && exercise ? (
                <>
                  <button type="button" className="button" onClick={validate}>
                    Check my answer
                  </button>
                  <button type="button" className="button" onClick={() => setQuery(exercise.starter)}>
                    Reset
                  </button>
                  <button type="button" className="button button-quiet" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
                    {showSolution ? 'Hide solution' : 'Show solution'}
                  </button>
                </>
              ) : null}
              <button type="button" className="button button-quiet" onClick={bookmark}>
                <Icon name="bookmark" /> Bookmark query
              </button>
            </div>
            {verdict ? (
              <p className={`callout${verdict.ok ? ' callout-exam' : ' callout-danger'}`} role="status">
                <span className="callout-label">{verdict.ok ? 'Correct' : 'Not yet'}</span>
                {verdict.reason}
              </p>
            ) : null}
            {showSolution && view === 'exercises' && exercise ? (
              <div className="callout">
                <span className="callout-label">Reference solution</span>
                <pre style={{ whiteSpace: 'pre-wrap', margin: '0 0 var(--space-2)' }}>
                  <code>{exercise.solution}</code>
                </pre>
                <RichText as="p" text={exercise.explanation} />
                <p className="small">
                  {getSources(exercise.refs).map((s, i) => (
                    <span key={s.id}>
                      {i > 0 ? ' · ' : ''}
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.title}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            ) : null}
            {outcome && 'error' in outcome ? (
              <p className="callout callout-danger" role="alert">
                <span className="callout-label">Query error</span>
                {outcome.error}
              </p>
            ) : null}
            {outcome && 'table' in outcome ? <ResultTable table={outcome.table} /> : null}
          </section>

          <Assistant
            context={`The learner is practising KQL in a simulator. Current query:\n${query}\n\nAvailable tables:\n${Object.entries(kqlDataset.tables)
              .map(([n, t]) => `${n}(${t.columns.map((c) => `${c.name}:${c.type}`).join(', ')})`)
              .join('\n')}`}
            references={[{ title: 'Kusto Query Language overview', url: 'https://learn.microsoft.com/en-us/kusto/query/' }]}
            placeholder="Ask the assistant to explain the query in the editor."
          />
        </div>

        <aside className="stack" aria-label="Reference">
          <section className="card">
            <h2>Sample tables</h2>
            <p className="small muted">Synthetic events. The simulator&apos;s clock is fixed at {kqlDataset.now}, so <code>ago()</code> is measured from that time.</p>
            {Object.entries(kqlDataset.tables).map(([name, t]) => (
              <details key={name}>
                <summary>
                  {name} <span className="muted small">&nbsp;· {t.rows.length} rows</span>
                </summary>
                <p className="small">{t.description}</p>
                <ul className="small">
                  {t.columns.map((c) => (
                    <li key={c.name}>
                      <code>{c.name}</code> <span className="muted">{c.type}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </section>
          <section className="card">
            <h2>Supported KQL subset</h2>
            <details>
              <summary>Tabular operators</summary>
              <p className="small">{SUPPORTED.operators.join(', ')}</p>
              <p className="small">Join kinds: {SUPPORTED.joinKinds.join(', ')}</p>
            </details>
            <details>
              <summary>Comparison and string operators</summary>
              <p className="small">{SUPPORTED.comparisons.join(', ')}</p>
            </details>
            <details>
              <summary>Aggregation functions</summary>
              <p className="small">{SUPPORTED.aggregations.join(', ')}</p>
            </details>
            <details>
              <summary>Scalar functions</summary>
              <p className="small">{SUPPORTED.functions.join(', ')}</p>
            </details>
            <details>
              <summary>Not supported</summary>
              <p className="small">{SUPPORTED.notSupported.join(', ')}</p>
            </details>
          </section>
          {saved.length > 0 ? (
            <section className="card">
              <h2>Bookmarked queries</h2>
              <ul className="list-plain">
                {saved.map((b) => (
                  <li key={b.id} className="row">
                    <div className="row-main">{b.title}</div>
                    <button
                      type="button"
                      className="button"
                      onClick={() => {
                        setView('free');
                        setQuery(b.query ?? '');
                        setOutcome(null);
                        setVerdict(null);
                      }}
                    >
                      Load
                    </button>
                    <button type="button" className="button button-quiet" onClick={() => update((s) => toggleBookmark(s, b))}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
