'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { QuestionCard } from '@/components/QuestionCard';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, Icon, PageHeader, ProgressBar } from '@/components/ui';
import { allQuestions, bulletText, course, lessonForBullet, lessonHref } from '@/lib/course';
import { assembleExam, formatClock, shuffledOptionIds, timeLimitSeconds } from '@/lib/exam';
import { newId } from '@/lib/inline';
import { breakdownByDomain, domainOfBullet, isAnswered, isCorrect, missedQuestionIds, percent, summarize } from '@/lib/scoring';
import { addAttempt, logActivity, recordAnswer, setConfidence, toggleFlag } from '@/lib/storage';
import type { AttemptResult, ExamAttempt, Question, Response } from '@/lib/types';

type Phase = 'setup' | 'run' | 'results';
type Mode = 'study' | 'timed';

const effective = (q: Question, r: Response | undefined, order: string[]): Response | null =>
  r ?? (q.kind === 'order' ? { kind: 'order', order } : null);

export default function PracticePage() {
  const { state, update, ready } = useStudy();
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<Mode>('study');
  const [domains, setDomains] = useState<string[]>(course.domains.map((d) => d.id));
  const [count, setCount] = useState(10);
  const [only, setOnly] = useState<'missed' | 'flagged' | 'low' | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('only');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (v === 'missed' || v === 'flagged' || v === 'low') setOnly(v);
  }, []);

  const onlyIds = useMemo(() => {
    if (only === 'missed') return missedQuestionIds(state);
    if (only === 'flagged') return Object.entries(state.questions).filter(([, p]) => p.flagged).map(([id]) => id);
    if (only === 'low') return Object.entries(state.questions).filter(([, p]) => p.confidence === 'low').map(([id]) => id);
    return undefined;
  }, [only, state]);

  const pool = useMemo(
    () => allQuestions.filter((q) => domains.includes(domainOfBullet(q.bullet)) && (!onlyIds || onlyIds.includes(q.id))),
    [domains, onlyIds],
  );
  const orders = useMemo(() => Object.fromEntries(questions.map((q) => [q.id, shuffledOptionIds(q, seed)])), [questions, seed]);

  const start = (overrides?: { mode?: Mode; count?: number; domains?: string[] }) => {
    const useDomains = overrides?.domains ?? domains;
    const useCount = overrides?.count ?? count;
    const useMode = overrides?.mode ?? mode;
    const s = (Date.now() % 2147483647) + 1;
    const picked = assembleExam(allQuestions, course.domains, { domains: useDomains, count: useCount, seed: s, ...(onlyIds ? { only: onlyIds } : {}) });
    if (picked.length === 0) return;
    const t = Date.now();
    setMode(useMode);
    setDomains(useDomains);
    setSeed(s);
    setQuestions(picked);
    setIndex(0);
    setResponses({});
    setRevealed({});
    setStartedAt(t);
    setNow(t);
    setDeadline(useMode === 'timed' ? t + timeLimitSeconds(picked.length) * 1000 : 0);
    setAttempt(null);
    setPhase('run');
  };

  const finish = useCallback(() => {
    const t = Date.now();
    const results: AttemptResult[] = questions.map((q) => {
      const r = effective(q, responses[q.id], orders[q.id] ?? []);
      return { questionId: q.id, bullet: q.bullet, correct: isCorrect(q, r), response: r };
    });
    const s = summarize(results);
    const label =
      (only ? `Review (${only}) · ` : '') +
      (domains.length === course.domains.length ? 'All domains' : course.domains.filter((d) => domains.includes(d.id)).map((d) => d.title).join(', '));
    const a: ExamAttempt = {
      id: newId('attempt'),
      mode,
      label,
      ...s,
      finishedAt: t,
      timeUsedSeconds: Math.round((t - startedAt) / 1000),
      results,
    };
    update((st) => {
      let nextState = st;
      // Study mode records each answer when it is checked; timed mode records them all here.
      for (const r of results) {
        if (mode === 'timed' || !revealed[r.questionId]) nextState = recordAnswer(nextState, r.questionId, r.correct, t);
      }
      return logActivity(addAttempt(nextState, a), `Practice session · ${s.percent}%`, '/practice/', t);
    });
    setAttempt(a);
    setPhase('results');
  }, [questions, responses, orders, only, domains, mode, startedAt, revealed, update]);

  useEffect(() => {
    if (phase !== 'run' || mode !== 'timed') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [phase, mode]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (phase === 'run' && mode === 'timed' && deadline > 0 && now >= deadline) finish();
  }, [phase, mode, deadline, now, finish]);

  /* ---------------- Setup ---------------- */
  if (phase === 'setup') {
    const max = pool.length;
    return (
      <>
        <title>{`Practice · ${course.shortTitle} Study`}</title>
        <PageHeader
          title="Practice"
          lead="Original practice questions written for this course from the SC-200 study guide objectives and Microsoft Learn. They are not Microsoft exam questions, and a session here does not reproduce the live exam's format, length or scoring."
        />
        <div className="grid grid-2">
          <section className="card" aria-labelledby="custom-title">
            <h2 id="custom-title">Build a session</h2>
            {only ? (
              <p className="callout">
                Limited to questions you {only === 'missed' ? 'last answered incorrectly' : only === 'flagged' ? 'flagged' : 'marked low confidence'}.{' '}
                <button type="button" className="button button-quiet" onClick={() => setOnly(null)}>
                  Use the whole bank
                </button>
              </p>
            ) : null}
            <fieldset>
              <legend>Mode</legend>
              <label className="field-inline" style={{ fontWeight: 400 }}>
                <input type="radio" name="mode" checked={mode === 'study'} onChange={() => setMode('study')} />
                Study mode: feedback after each question
              </label>
              <label className="field-inline" style={{ fontWeight: 400 }}>
                <input type="radio" name="mode" checked={mode === 'timed'} onChange={() => setMode('timed')} />
                Timed mode: countdown, feedback at the end
              </label>
            </fieldset>
            <fieldset>
              <legend>Exam domains</legend>
              {course.domains.map((d) => (
                <label key={d.id} className="field-inline" style={{ fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    checked={domains.includes(d.id)}
                    onChange={(e) => setDomains(e.target.checked ? [...domains, d.id] : domains.filter((x) => x !== d.id))}
                  />
                  {d.title} ({d.weight})
                </label>
              ))}
            </fieldset>
            <div className="field">
              <label htmlFor="count">Number of questions ({max} available)</label>
              <input
                id="count"
                type="number"
                min={1}
                max={Math.max(1, max)}
                value={Math.min(count, Math.max(1, max))}
                onChange={(e) => setCount(Math.max(1, Math.min(max, Number(e.target.value) || 1)))}
              />
            </div>
            <p className="small muted">
              Questions are drawn in proportion to the study guide&apos;s domain weights and shuffled.
              {mode === 'timed' ? ` Time limit: ${formatClock(timeLimitSeconds(Math.min(count, max)))}.` : ''}
            </p>
            <button type="button" className="button button-primary" disabled={!ready || max === 0} onClick={() => start()}>
              Start session
            </button>
            {max === 0 ? <p className="small muted">No questions match this selection.</p> : null}
          </section>

          <section className="card" aria-labelledby="preset-title">
            <h2 id="preset-title">Quick starts</h2>
            <ul className="list-plain">
              <li className="row">
                <div className="row-main">
                  <span className="row-title">Mock exam</span>
                  <p className="small muted" style={{ margin: 0 }}>
                    Up to 50 questions across all domains, weighted, timed.
                  </p>
                </div>
                <button
                  type="button"
                  className="button"
                  disabled={!ready}
                  onClick={() => start({ mode: 'timed', count: Math.min(50, allQuestions.length), domains: course.domains.map((d) => d.id) })}
                >
                  Start mock exam
                </button>
              </li>
              {course.domains.map((d) => {
                const n = allQuestions.filter((q) => domainOfBullet(q.bullet) === d.id).length;
                return (
                  <li key={d.id} className="row">
                    <div className="row-main">
                      <span className="row-title">Domain quiz: {d.title}</span>
                      <p className="small muted" style={{ margin: 0 }}>
                        {Math.min(10, n)} questions, study mode
                      </p>
                    </div>
                    <button type="button" className="button" disabled={!ready || n === 0} onClick={() => start({ mode: 'study', count: Math.min(10, n), domains: [d.id] })}>
                      Start quiz
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <section className="card" style={{ marginTop: 'var(--space-4)' }} aria-labelledby="history-title">
          <h2 id="history-title">Score history</h2>
          {state.attempts.length === 0 ? (
            <EmptyState title="No sessions yet" />
          ) : (
            <ul className="list-plain">
              {state.attempts.slice(0, 10).map((a) => (
                <li key={a.id} className="row">
                  <div className="row-main">
                    <span className="row-title">{a.label}</span>
                    <p className="small muted" style={{ margin: 0 }}>
                      {new Date(a.finishedAt).toLocaleString()} · {a.mode} · {formatClock(a.timeUsedSeconds)}
                    </p>
                  </div>
                  <Badge tone={a.percent >= 70 ? 'success' : 'warning'}>
                    {a.percent}% · {a.score}/{a.total}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </>
    );
  }

  /* ---------------- Results ---------------- */
  if (phase === 'results' && attempt) {
    const byDomain = breakdownByDomain(attempt.results, course.domains);
    const missedBullets = [...new Set(attempt.results.filter((r) => !r.correct).map((r) => r.bullet))];
    return (
      <>
        <title>{`Results · ${course.shortTitle} Study`}</title>
        <PageHeader title="Session results" parent={{ href: '/practice/', label: 'Practice' }} />
        <div className="stack">
          <section className="card" role="status">
            <h2>
              {attempt.percent}% · {attempt.score} of {attempt.total} correct
            </h2>
            <p className="muted">
              {attempt.label} · {attempt.mode} mode · time used {formatClock(attempt.timeUsedSeconds)}. This percentage is for this
              practice session only; it is not a prediction of a Microsoft exam score.
            </p>
            <div className="button-row">
              <button type="button" className="button button-primary" onClick={() => setPhase('setup')}>
                New session
              </button>
              <Link className="button" href="/review/">
                Go to Review
              </Link>
            </div>
          </section>
          <section className="card" aria-labelledby="bd-title">
            <h2 id="bd-title">By exam domain</h2>
            <ul className="list-plain">
              {byDomain.map((b) => (
                <li key={b.id} className="row">
                  <div className="row-main">
                    <span className="row-title">{b.title}</span>
                    <ProgressBar value={b.percent} label={`${b.title} score`} />
                  </div>
                  <Badge tone={b.percent >= 70 ? 'success' : 'warning'}>
                    {b.percent}% · {b.correct}/{b.total}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
          {missedBullets.length > 0 ? (
            <section className="card" aria-labelledby="weak-title">
              <h2 id="weak-title">Objectives to review</h2>
              <ul>
                {missedBullets.map((b) => {
                  const l = lessonForBullet(b);
                  return (
                    <li key={b}>
                      {bulletText(b)}
                      {l ? (
                        <>
                          {' · '}
                          <Link href={lessonHref(l.id, 'topics')}>{l.title}</Link>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
          <section aria-labelledby="review-title">
            <h2 id="review-title">Answer review</h2>
            <div className="stack">
              {questions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  number={i + 1}
                  response={effective(q, responses[q.id], orders[q.id] ?? [])}
                  onChange={() => undefined}
                  revealed
                  order={orders[q.id] ?? []}
                />
              ))}
            </div>
          </section>
        </div>
      </>
    );
  }

  /* ---------------- Run ---------------- */
  const q = questions[index];
  if (!q) return <EmptyState title="No question to show" />;
  const order = orders[q.id] ?? [];
  const response = responses[q.id];
  const isRevealed = mode === 'study' && revealed[q.id] === true;
  const flagged = state.questions[q.id]?.flagged === true;
  const answeredCount = questions.filter((x) => isAnswered(x, effective(x, responses[x.id], orders[x.id] ?? []))).length;
  const remaining = mode === 'timed' ? Math.max(0, Math.round((deadline - now) / 1000)) : 0;
  const last = index === questions.length - 1;

  const check = () => {
    const r = effective(q, response, order);
    if (!responses[q.id] && r) setResponses((all) => ({ ...all, [q.id]: r }));
    setRevealed((all) => ({ ...all, [q.id]: true }));
    update((s) => recordAnswer(s, q.id, isCorrect(q, r), Date.now()));
  };

  return (
    <>
      <title>{`Question ${index + 1} · ${course.shortTitle} Study`}</title>
      <PageHeader title={mode === 'timed' ? 'Timed practice' : 'Study practice'} />
      <div className="stack">
        <div className="quiz-bar">
          <span>
            Question {index + 1} of {questions.length} · {answeredCount} answered
          </span>
          {mode === 'timed' ? (
            <span className="timer" role="timer" aria-label={`Time remaining ${formatClock(remaining)}`}>
              <Icon name="clock" /> {formatClock(remaining)}
            </span>
          ) : null}
        </div>
        <ProgressBar value={percent(index + 1, questions.length)} label="Session progress" />
        <QuestionCard
          key={q.id}
          question={q}
          number={index + 1}
          response={effective(q, response, order)}
          onChange={(r) => setResponses((all) => ({ ...all, [q.id]: r }))}
          revealed={isRevealed}
          order={order}
        />
        {isRevealed ? (
          <fieldset>
            <legend>How confident were you?</legend>
            <div className="button-row">
              {(['low', 'medium', 'high'] as const).map((c) => (
                <button key={c} type="button" className="button" aria-pressed={state.questions[q.id]?.confidence === c} onClick={() => update((s) => setConfidence(s, q.id, c))}>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}
        <div className="button-row">
          <button type="button" className="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous
          </button>
          {mode === 'study' && !isRevealed ? (
            <button type="button" className="button button-primary" disabled={!isAnswered(q, effective(q, response, order))} onClick={check}>
              Check answer
            </button>
          ) : last ? (
            <button type="button" className="button button-primary" onClick={finish}>
              Finish and see results
            </button>
          ) : (
            <button type="button" className="button button-primary" onClick={() => setIndex(index + 1)}>
              Next
            </button>
          )}
          <button type="button" className="button" aria-pressed={flagged} onClick={() => update((s) => toggleFlag(s, q.id))}>
            <Icon name="flag" /> {flagged ? 'Flagged for review' : 'Flag for review'}
          </button>
          {!last || mode === 'timed' ? (
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                if (window.confirm('End this session now and see your results? Unanswered questions count as incorrect.')) finish();
              }}
            >
              End session
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}
