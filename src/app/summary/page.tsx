'use client';

import Link from 'next/link';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, Icon, PageHeader, ProgressBar, StatCard } from '@/components/ui';
import {
  bulletText,
  course,
  lessonHref,
  lessonsInDomain,
  orderedLessons,
  progressOf,
  questionBullet,
} from '@/lib/course';
import { domainOfBullet, percent, weakObjectives } from '@/lib/scoring';

export default function SummaryPage() {
  const { state } = useStudy();
  const overall = progressOf(state, orderedLessons);
  const weak = weakObjectives(state, questionBullet, bulletText);

  return (
    <>
      <title>{`Exam Summary · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Exam Summary"
        lead={`Overview of the ${course.examCode} exam domains, your progress, and key objectives to master.`}
      />
      <div className="stack">
        {/* Exam overview */}
        <section className="card" aria-labelledby="exam-overview">
          <h2 id="exam-overview" style={{ margin: 0 }}>
            {course.examCode} — {course.title}
          </h2>
          <p className="muted">{course.description}</p>
          <div className="grid grid-4" style={{ marginTop: 'var(--space-3)' }}>
            <StatCard label="Domains" value={String(course.domains.length)} detail="Exam weight ranges shown" />
            <StatCard label="Lessons" value={String(orderedLessons.length)} detail={`${overall.done} complete`} />
            <StatCard label="Progress" value={`${overall.percent}%`} detail={`${overall.done} of ${overall.total} lessons`} />
            <StatCard
              label="Weak objectives"
              value={String(weak.length)}
              detail="Scoring under 70%"
            />
          </div>
        </section>

        {/* Domain breakdown */}
        <section aria-labelledby="domains-title">
          <h2 id="domains-title">Exam Domains</h2>
          <div className="stack">
            {course.domains.map((domain) => {
              const lessons = lessonsInDomain(domain.id);
              const p = progressOf(state, lessons);

              // Question accuracy for this domain
              let correct = 0;
              let total = 0;
              for (const [qid, qState] of Object.entries(state.questions)) {
                const b = questionBullet(qid);
                if (!b || domainOfBullet(b) !== domain.id) continue;
                total += qState.history.length;
                correct += qState.history.filter((h) => h.correct).length;
              }
              const accuracy = percent(correct, total);

              // Weak objectives in this domain
              const domainWeak = weak.filter((w) => domainOfBullet(w.bullet) === domain.id);

              return (
                <article key={domain.id} className="card" aria-labelledby={`domain-${domain.id}`}>
                  <div className="page-header-row">
                    <h3 id={`domain-${domain.id}`} style={{ margin: 0 }}>
                      <Icon name="book" /> {domain.title}
                    </h3>
                    <Badge tone="action">{domain.weight}</Badge>
                  </div>

                  {/* Progress bars */}
                  <div className="stack" style={{ marginTop: 'var(--space-2)' }}>
                    <div>
                      <p className="small muted">
                        Lessons: {p.done} of {p.total}
                      </p>
                      <ProgressBar value={p.percent} label={`${domain.title} lesson progress`} />
                    </div>
                    {total > 0 && (
                      <div>
                        <p className="small muted">
                          Question accuracy: {correct}/{total}
                        </p>
                        <ProgressBar
                          value={accuracy}
                          label={`${domain.title} question accuracy`}
                        />
                      </div>
                    )}
                  </div>

                  {/* Objective groups */}
                  <h4 style={{ marginTop: 'var(--space-3)' }}>Key objectives</h4>
                  <ul className="list-plain">
                    {domain.groups.map((group) => (
                      <li key={group.id} style={{ marginBottom: 'var(--space-2)' }}>
                        <p style={{ fontWeight: 500, marginBottom: 'var(--space-1)' }}>
                          {group.title}
                        </p>
                        <ul style={{ paddingLeft: 'var(--space-3)', margin: 0 }}>
                          {group.bullets.map((bullet) => {
                            const isWeak = domainWeak.some((w) => w.bullet === bullet.id);
                            const lesson = orderedLessons.find((l) =>
                              l.bullets.includes(bullet.id)
                            );
                            return (
                              <li
                                key={bullet.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 'var(--space-1)',
                                  marginBottom: 'var(--space-1)',
                                }}
                              >
                                {isWeak ? (
                                  <Badge tone="danger">⚠</Badge>
                                ) : (
                                  <span style={{ width: '1.25rem' }} />
                                )}
                                <span style={{ flex: 1 }}>{bullet.text}</span>
                                {lesson && (
                                  <Link
                                    href={lessonHref(lesson.id)}
                                    className="small"
                                    style={{ whiteSpace: 'nowrap' }}
                                  >
                                    Study →
                                  </Link>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    ))}
                  </ul>

                  {/* Lessons in this domain */}
                  <h4 style={{ marginTop: 'var(--space-3)' }}>
                    Lessons ({lessons.length})
                  </h4>
                  <ul className="list-plain">
                    {lessons.map((lesson) => {
                      const complete = state.lessons[lesson.id]?.completedAt !== undefined;
                      return (
                        <li key={lesson.id} className="row">
                          <div className="row-main">
                            <Link href={lessonHref(lesson.id)}>{lesson.title}</Link>
                            <p className="small muted" style={{ margin: 0 }}>
                              {lesson.topics.length} topics · {lesson.flashcards.length}{' '}
                              flashcards · {lesson.knowledgeCheck.length} questions
                            </p>
                          </div>
                          <Badge tone={complete ? 'success' : 'neutral'}>
                            {complete ? 'Complete' : 'In progress'}
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Weak objectives summary */}
        {weak.length > 0 && (
          <section className="card" aria-labelledby="weak-summary">
            <h2 id="weak-summary">
              Objectives needing attention <Badge tone="danger">{weak.length}</Badge>
            </h2>
            <p className="muted">
              These objectives have a score below 70%. Focus your study here first.
            </p>
            <ul className="list-plain">
              {weak.slice(0, 10).map((w) => {
                const lesson = orderedLessons.find((l) => l.bullets.includes(w.bullet));
                return (
                  <li key={w.bullet} className="row">
                    <div className="row-main">
                      <span>{w.text}</span>
                      {lesson && (
                        <p className="small muted" style={{ margin: 0 }}>
                          <Link href={lessonHref(lesson.id)}>{lesson.title}</Link>
                        </p>
                      )}
                    </div>
                    <Badge tone="danger">
                      {w.percent}% · {w.correct}/{w.total}
                    </Badge>
                  </li>
                );
              })}
            </ul>
            {weak.length > 10 && (
              <p className="small muted">
                And {weak.length - 10} more... See the{' '}
                <Link href="/progress/">Progress page</Link> for the full list.
              </p>
            )}
          </section>
        )}

        {/* Quick study plan */}
        <section className="card" aria-labelledby="study-plan">
          <h2 id="study-plan">Recommended study plan</h2>
          <ol className="list-plain">
            <li>
              <strong>Review weak objectives first</strong> — focus on the{' '}
              {weak.length} objectives scoring below 70%.
            </li>
            <li>
              <strong>Complete incomplete lessons</strong> —{' '}
              {overall.total - overall.done} lessons remaining.
            </li>
            <li>
              <strong>Practice with flashcards</strong> — study the{' '}
              <Link href="/flashcards/">flashcard deck</Link> to reinforce key terms.
            </li>
            <li>
              <strong>Take a practice exam</strong> — test yourself on the{' '}
              <Link href="/practice/">Practice page</Link>.
            </li>
            <li>
              <strong>Review missed questions</strong> — revisit the{' '}
              <Link href="/review/">Review page</Link> for questions you got wrong.
            </li>
          </ol>
        </section>
      </div>
    </>
  );
}
