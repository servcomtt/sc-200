'use client';

import Link from 'next/link';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, PageHeader, ProgressBar, StatCard, formatDate } from '@/components/ui';
import {
  bulletText,
  checkAverage,
  course,
  lessonForBullet,
  lessonHref,
  lessonsInDomain,
  nextLesson,
  orderedLessons,
  progressOf,
  questionBullet,
} from '@/lib/course';
import { weakObjectives } from '@/lib/scoring';

export default function DashboardPage() {
  const { state, ready } = useStudy();
  const overall = progressOf(state, orderedLessons);
  const checks = checkAverage(state);
  const lastAttempt = state.attempts[0];
  const best = state.attempts.reduce((m, a) => Math.max(m, a.percent), 0);
  const weak = weakObjectives(state, questionBullet, bulletText).slice(0, 5);
  const recommended = nextLesson(state);

  // Next 3 lessons in the study path
  const completedIds = new Set(orderedLessons.filter((l) => state.lessons[l.id]?.completedAt).map((l) => l.id));
  const nextLessons = orderedLessons.filter((l) => !completedIds.has(l.id)).slice(0, 3);

  return (
    <>
      <PageHeader title="Dashboard" lead={course.title} />
      <div className="stack">
        <section className="card" aria-labelledby="resume-title">
          <h2 id="resume-title">{state.lastLocation ? 'Continue where you left off' : 'Start studying'}</h2>
          {state.lastLocation ? (
            <>
              <p>{state.lastLocation.label}</p>
              <div className="button-row">
                <Link className="button button-primary" href={state.lastLocation.href}>
                  Resume
                </Link>
                {recommended ? (
                  <Link className="button" href={lessonHref(recommended.id)}>
                    Next lesson: {recommended.title}
                  </Link>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <p>
                {ready && recommended
                  ? `Recommended first lesson: ${recommended.title}.`
                  : 'Work through the lessons in study-guide order, then test yourself.'}
              </p>
              <div className="button-row">
                {recommended ? (
                  <Link className="button button-primary" href={lessonHref(recommended.id)}>
                    Start the first lesson
                  </Link>
                ) : null}
                <Link className="button" href="/learn/">
                  Browse all lessons
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Study path preview — next 3 lessons */}
        {nextLessons.length > 0 && (
          <section className="card" aria-labelledby="path-title">
            <h2 id="path-title">Your study path</h2>
            <ul className="list-plain">
              {nextLessons.map((l, i) => {
                const position = orderedLessons.findIndex((ol) => ol.id === l.id) + 1;
                return (
                  <li key={l.id} className="row">
                    <div className="row-main">
                      <Link className="row-title" href={lessonHref(l.id)}>
                        {i === 0 ? '▶ ' : ''}{l.title}
                      </Link>
                      <span className="small muted">
                        Lesson {position} · {l.topics.length} topics · ~{l.minutes} min
                      </span>
                    </div>
                    {i === 0 ? <Badge tone="action">Next up</Badge> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-label="Progress summary" className="grid grid-4">
          <StatCard label="Course progress" value={`${overall.percent}%`} detail={`${overall.done} of ${overall.total} lessons complete, ${overall.total - overall.done} remaining`} />
          <StatCard
            label="Knowledge checks"
            value={checks.attempts > 0 ? `${checks.percent}%` : 'None yet'}
            detail={checks.attempts > 0 ? `Latest result per lesson, ${checks.attempts} attempt${checks.attempts === 1 ? '' : 's'}` : 'Each lesson ends with a knowledge check'}
          />
          <StatCard
            label="Latest practice exam"
            value={lastAttempt ? `${lastAttempt.percent}%` : 'None yet'}
            detail={lastAttempt ? `${lastAttempt.score}/${lastAttempt.total} on ${formatDate(lastAttempt.finishedAt)}` : 'Try a domain quiz or a mock exam'}
          />
          <StatCard label="Best practice score" value={state.attempts.length > 0 ? `${best}%` : 'None yet'} detail={`${state.attempts.length} session${state.attempts.length === 1 ? '' : 's'} recorded`} />
        </section>

        <section aria-labelledby="domains-title">
          <h2 id="domains-title">Progress by exam domain</h2>
          <div className="grid grid-3">
            {course.domains.map((d) => {
              const p = progressOf(state, lessonsInDomain(d.id));
              return (
                <div key={d.id} className="card">
                  <div className="page-header-row">
                    <h3 style={{ margin: 0 }}>{d.title}</h3>
                    <Badge tone="action">{d.weight}</Badge>
                  </div>
                  <p className="small muted" style={{ margin: 'var(--space-2) 0' }}>
                    {p.done} of {p.total} lessons · {p.percent}%
                  </p>
                  <ProgressBar value={p.percent} label={`${d.title} progress`} />
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid grid-2">
          <section className="card" aria-labelledby="weak-title">
            <h2 id="weak-title">Weak objectives</h2>
            {weak.length === 0 ? (
              <EmptyState title="Nothing flagged yet">Objectives you score under 70% on appear here once you have answered a few questions.</EmptyState>
            ) : (
              <ul className="list-plain">
                {weak.map((w) => {
                  const l = lessonForBullet(w.bullet);
                  return (
                    <li key={w.bullet} className="row">
                      <div className="row-main">
                        <span className="row-title">{w.text}</span>
                        {l ? (
                          <p className="small" style={{ margin: 0 }}>
                            <Link href={lessonHref(l.id, 'topics')}>Review: {l.title}</Link>
                          </p>
                        ) : null}
                      </div>
                      <Badge tone="danger">
                        {w.percent}% · {w.correct}/{w.total}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card" aria-labelledby="recent-title">
            <h2 id="recent-title">Recent activity</h2>
            {state.activity.length === 0 ? (
              <EmptyState title="No activity yet">Lessons, labs and practice sessions you open are listed here.</EmptyState>
            ) : (
              <ul className="list-plain">
                {state.activity.slice(0, 6).map((a) => (
                  <li key={`${a.href}-${a.at}`} className="row">
                    <div className="row-main">
                      <Link href={a.href}>{a.label}</Link>
                    </div>
                    <span className="small muted">{formatDate(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="card" aria-labelledby="quick-title">
          <h2 id="quick-title">Quick actions</h2>
          <div className="button-row">
            <Link className="button" href="/practice/">
              Practice exam
            </Link>
            <Link className="button" href="/kql/">
              KQL lab
            </Link>
            <Link className="button" href="/labs/">
              Hands-on labs
            </Link>
            <Link className="button" href="/review/">
              Review missed questions
            </Link>
            <Link className="button" href="/notes/">
              Notes and highlights
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
