'use client';

import Link from 'next/link';
import { useStudy } from '@/components/StudyProvider';
import { Badge, PageHeader, ProgressBar } from '@/components/ui';
import { course, isLessonComplete, lessonHref, lessonsInDomain, lessonsInGroup, progressOf } from '@/lib/course';

export default function LearnPage() {
  const { state } = useStudy();
  return (
    <>
      <title>{`Learn · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Learn"
        lead={
          <>
            Lessons follow the three exam domains and the objective order of the official study guide (skills measured as of{' '}
            {course.studyGuide.skillsMeasuredAsOf}).
          </>
        }
      />
      <div className="stack">
        {course.domains.map((d) => {
          const p = progressOf(state, lessonsInDomain(d.id));
          return (
            <section key={d.id} className="card" aria-labelledby={`dom-${d.id}`}>
              <div className="page-header-row">
                <h2 id={`dom-${d.id}`} style={{ margin: 0 }}>
                  {d.title}
                </h2>
                <Badge tone="action">{d.weight} of the exam</Badge>
              </div>
              <p className="small muted" style={{ margin: 'var(--space-2) 0' }}>
                {p.done} of {p.total} lessons complete
              </p>
              <ProgressBar value={p.percent} label={`${d.title} progress`} />
              {d.groups.map((g) => (
                <section key={g.id} aria-labelledby={`grp-${g.id}`}>
                  <h3 id={`grp-${g.id}`}>{g.title}</h3>
                  <ul className="list-plain">
                    {lessonsInGroup(g.id).map((l) => {
                      const lp = state.lessons[l.id];
                      const done = isLessonComplete(state, l.id);
                      const started = (lp?.topicsSeen.length ?? 0) > 0;
                      return (
                        <li key={l.id} className="row">
                          <div className="row-main">
                            <Link className="row-title" href={lessonHref(l.id)}>
                              {l.title}
                            </Link>
                            <details>
                              <summary className="small">
                                {l.bullets.length} study guide objective{l.bullets.length === 1 ? '' : 's'} · {l.topics.length} topics · about {l.minutes} min
                              </summary>
                              <ul className="small">
                                {g.bullets
                                  .filter((b) => l.bullets.includes(b.id))
                                  .map((b) => (
                                    <li key={b.id}>{b.text}</li>
                                  ))}
                              </ul>
                            </details>
                          </div>
                          {done ? (
                            <Badge tone="success">Completed</Badge>
                          ) : started ? (
                            <Badge tone="warning">
                              In progress · {lp?.topicsSeen.length}/{l.topics.length} topics
                            </Badge>
                          ) : (
                            <Badge>Not started</Badge>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
