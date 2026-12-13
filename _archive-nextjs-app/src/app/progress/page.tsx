'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, PageHeader, ProgressBar, downloadText, formatDate } from '@/components/ui';
import { bulletText, course, getLesson, kqlExercises, labs, lessonHref, lessonsInDomain, orderedLessons, progressOf, questionBullet } from '@/lib/course';
import { domainOfBullet, percent, weakObjectives } from '@/lib/scoring';
import { MAX_BACKUP_BYTES, emptyState, exportBackup, importBackup, setPrefs } from '@/lib/storage';

export default function ProgressPage() {
  const { state, update, replace } = useStudy();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const overall = progressOf(state, orderedLessons);
  const weak = weakObjectives(state, questionBullet, bulletText);
  const labsDone = labs.filter((l) => state.labs[l.id]?.completedAt !== undefined).length;
  const kqlDone = kqlExercises.filter((e) => state.kql[e.id]?.solvedAt !== undefined).length;
  const trend = [...state.attempts].reverse().slice(-12);

  const mastery = course.domains.map((d) => {
    let correct = 0;
    let total = 0;
    for (const [qid, p] of Object.entries(state.questions)) {
      const b = questionBullet(qid);
      if (!b || domainOfBullet(b) !== d.id) continue;
      total += p.history.length;
      correct += p.history.filter((h) => h.correct).length;
    }
    return { d, correct, total, percent: percent(correct, total), lessons: progressOf(state, lessonsInDomain(d.id)) };
  });

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setMessage({ tone: 'error', text: 'The file is too large to be a backup from this app.' });
      return;
    }
    const result = importBackup(await file.text(), course.contentVersion);
    if (!result.ok) {
      setMessage({ tone: 'error', text: result.error });
      return;
    }
    if (!window.confirm('Replace all current progress, notes and settings in this browser with the backup?')) return;
    replace(result.state);
    setMessage({ tone: 'ok', text: 'Backup restored.' });
  };

  return (
    <>
      <title>{`Progress · ${course.shortTitle} Study`}</title>
      <PageHeader title="Progress" lead="Mastery by domain, history, settings, and backup of your learning data." />
      <div className="stack">
        <section className="card" aria-labelledby="overall-title">
          <h2 id="overall-title">Overall</h2>
          <p>
            {overall.done} of {overall.total} lessons complete ({overall.percent}%) · {labsDone} of {labs.length} labs · {kqlDone} of{' '}
            {kqlExercises.length} KQL exercises solved
          </p>
          <ProgressBar value={overall.percent} label="Course progress" />
        </section>

        <section className="card" aria-labelledby="mastery-title">
          <h2 id="mastery-title">Mastery by exam domain</h2>
          <ul className="list-plain">
            {mastery.map((m) => (
              <li key={m.d.id} className="row">
                <div className="row-main">
                  <span className="row-title">
                    {m.d.title} ({m.d.weight})
                  </span>
                  <p className="small muted" style={{ margin: 0 }}>
                    Lessons {m.lessons.done}/{m.lessons.total} · questions answered correctly {m.correct}/{m.total}
                  </p>
                  <ProgressBar value={m.percent} label={`${m.d.title} question accuracy`} />
                </div>
                <Badge tone={m.total === 0 ? 'neutral' : m.percent >= 70 ? 'success' : 'warning'}>{m.total === 0 ? 'No answers yet' : `${m.percent}%`}</Badge>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid grid-2">
          <section className="card" aria-labelledby="trend-title">
            <h2 id="trend-title">Practice score trend</h2>
            {trend.length === 0 ? (
              <EmptyState title="No practice sessions yet">
                <Link href="/practice/">Start a session</Link>
              </EmptyState>
            ) : (
              <ol className="list-plain">
                {trend.map((a) => (
                  <li key={a.id} className="row">
                    <div className="row-main">
                      <span className="small muted">
                        {formatDate(a.finishedAt)} · {a.label}
                      </span>
                      <ProgressBar value={a.percent} label={`Score ${a.percent}%`} />
                    </div>
                    <Badge tone={a.percent >= 70 ? 'success' : 'warning'}>{a.percent}%</Badge>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section className="card" aria-labelledby="checks-title">
            <h2 id="checks-title">Knowledge-check history</h2>
            {Object.values(state.lessons).every((l) => l.checks.length === 0) ? (
              <EmptyState title="No knowledge checks taken yet" />
            ) : (
              <ul className="list-plain">
                {Object.entries(state.lessons)
                  .filter(([, l]) => l.checks.length > 0)
                  .map(([id, l]) => {
                    const lesson = getLesson(id);
                    const last = l.checks[l.checks.length - 1]!;
                    return (
                      <li key={id} className="row">
                        <div className="row-main">
                          {lesson ? <Link href={lessonHref(id, 'check')}>{lesson.title}</Link> : id}
                          <p className="small muted" style={{ margin: 0 }}>
                            {l.checks.length} attempt{l.checks.length === 1 ? '' : 's'} · scores {l.checks.map((c) => `${c.score}/${c.total}`).join(', ')}
                          </p>
                        </div>
                        <Badge tone={percent(last.score, last.total) >= 70 ? 'success' : 'warning'}>
                          Latest {last.score}/{last.total}
                        </Badge>
                      </li>
                    );
                  })}
              </ul>
            )}
          </section>
        </div>

        <section className="card" aria-labelledby="weak-title">
          <h2 id="weak-title">Weak objectives</h2>
          {weak.length === 0 ? (
            <EmptyState title="No weak objectives identified">Objectives appear here when you have at least two answers and score under 70%.</EmptyState>
          ) : (
            <ul className="list-plain">
              {weak.map((w) => (
                <li key={w.bullet} className="row">
                  <div className="row-main">{w.text}</div>
                  <Badge tone="danger">
                    {w.percent}% · {w.correct}/{w.total}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card" aria-labelledby="settings-title">
          <h2 id="settings-title">Settings</h2>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="theme">Theme</label>
              <select id="theme" value={state.prefs.theme} onChange={(e) => update((s) => setPrefs(s, { theme: e.target.value as 'system' | 'light' | 'dark' }))}>
                <option value="system">Match system</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="text-size">Text size</label>
              <select id="text-size" value={state.prefs.textSize} onChange={(e) => update((s) => setPrefs(s, { textSize: e.target.value as 'normal' | 'large' }))}>
                <option value="normal">Normal</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
          <label className="field-inline" style={{ fontWeight: 400 }}>
            <input type="checkbox" checked={state.prefs.focusMode} onChange={(e) => update((s) => setPrefs(s, { focusMode: e.target.checked }))} />
            Reduced distraction: hide the navigation while reading (the top bar stays)
          </label>

          <h3>Study assistant (optional)</h3>
          <p className="small muted">
            Off by default. When enabled, the lesson text on screen and the question you type are sent to the endpoint below, which
            must speak the Ollama chat API. Use a model you run yourself. The rest of the app works without it.
          </p>
          <label className="field-inline" style={{ fontWeight: 400 }}>
            <input type="checkbox" checked={state.prefs.assistantEnabled} onChange={(e) => update((s) => setPrefs(s, { assistantEnabled: e.target.checked }))} />
            Enable the study assistant
          </label>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="assistant-url">Endpoint URL</label>
              <input id="assistant-url" type="url" value={state.prefs.assistantUrl} onChange={(e) => update((s) => ({ ...s, prefs: { ...s.prefs, assistantUrl: e.target.value.slice(0, 300) } }))} />
            </div>
            <div className="field">
              <label htmlFor="assistant-model">Model name</label>
              <input id="assistant-model" type="text" value={state.prefs.assistantModel} onChange={(e) => update((s) => ({ ...s, prefs: { ...s.prefs, assistantModel: e.target.value.slice(0, 80) } }))} />
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="data-title">
          <h2 id="data-title">Backup and reset</h2>
          <p className="small muted">
            Progress, notes, highlights, bookmarks and settings are stored in this browser only. Export a backup to move them to
            another browser or keep them safe.
          </p>
          {message ? (
            <p className={`callout${message.tone === 'error' ? ' callout-danger' : ''}`} role={message.tone === 'error' ? 'alert' : 'status'}>
              {message.text}
            </p>
          ) : null}
          <div className="button-row">
            <button
              type="button"
              className="button"
              onClick={() => downloadText(`sc200-study-backup-${new Date().toISOString().slice(0, 10)}.json`, exportBackup(state), 'application/json')}
            >
              Export backup
            </button>
            <button type="button" className="button" onClick={() => fileRef.current?.click()}>
              Restore from backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Backup file to restore"
              tabIndex={-1}
              onChange={(e) => {
                void onImport(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              className="button button-danger"
              onClick={() => {
                if (window.confirm('Delete all progress, notes, highlights and bookmarks in this browser? This cannot be undone. Export a backup first if you might want them back.')) {
                  replace({ ...emptyState(course.contentVersion), prefs: state.prefs });
                  setMessage({ tone: 'ok', text: 'All learning data was reset.' });
                }
              }}
            >
              Reset all progress
            </button>
          </div>
          <p className="small muted">Last activity: {state.activity[0] ? formatDate(state.activity[0].at) : 'none recorded'}</p>
        </section>
      </div>
    </>
  );
}
