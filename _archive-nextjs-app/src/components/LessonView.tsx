'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { bulletInfo, bulletText, course, getLab, getLesson, getSources, isLessonComplete, lessonHref, orderedLessons } from '@/lib/course';
import { plainText } from '@/lib/inline';
import { isBookmarked, logActivity, markTopicSeen, setLessonComplete, toggleBookmark } from '@/lib/storage';
import type { Block, Lesson } from '@/lib/types';
import { useAnnotations } from './Annotations';
import { Assistant } from './Assistant';
import { AnnotationContext, Blocks, RichText } from './Blocks';
import { DiagramView, Flashcards, KnowledgeCheck } from './LessonParts';
import { useStudy } from './StudyProvider';
import { Badge, EmptyState, Icon, PageHeader } from './ui';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'topics', label: 'Topics' },
  { id: 'hands-on', label: 'Hands-on' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'labs', label: 'Labs' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'check', label: 'Practice questions' },
  { id: 'summary', label: 'Summary' },
  { id: 'references', label: 'References' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const blockText = (blocks: Block[]): string =>
  blocks
    .map((b) => {
      switch (b.type) {
        case 'p':
        case 'h':
        case 'note':
          return plainText(b.text);
        case 'list':
          return b.items.map(plainText).join('\n');
        case 'code':
          return b.code;
        case 'table':
          return [b.headers.join(' | '), ...b.rows.map((r) => r.map(plainText).join(' | '))].join('\n');
      }
    })
    .join('\n');

export function LessonView({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  if (!lesson) return <EmptyState title="Lesson not found">Go back to Learn and choose a lesson.</EmptyState>;
  return <LessonBody lesson={lesson} />;
}

function LessonBody({ lesson }: { lesson: Lesson }) {
  const { state, update, ready } = useStudy();
  const [tab, setTab] = useState<TabId>('overview');
  const [topicId, setTopicId] = useState(lesson.topics[0]?.id ?? '');
  const [openScenario, setOpenScenario] = useState<Record<string, boolean>>({});
  const resumed = useRef(false);
  const ann = useAnnotations(lesson.id);

  // Deep links: #tab or #topics/topic-id
  useEffect(() => {
    const apply = () => {
      const [t, topic] = decodeURIComponent(window.location.hash.replace(/^#/, '')).split('/');
      if (t && TABS.some((x) => x.id === t)) {
        resumed.current = true;
        setTab(t as TabId);
        if (topic && lesson.topics.some((x) => x.id === topic)) setTopicId(topic);
      }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, [lesson]);

  // No deep link: resume at the topic last read in this lesson.
  useEffect(() => {
    if (!ready || resumed.current) return;
    resumed.current = true;
    const last = state.lessons[lesson.id]?.lastTopic;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (last && lesson.topics.some((t) => t.id === last)) setTopicId(last);
  }, [ready, state.lessons, lesson]);

  const tabLabel = TABS.find((t) => t.id === tab)?.label ?? '';
  const topic = lesson.topics.find((t) => t.id === topicId) ?? lesson.topics[0];

  useEffect(() => {
    if (!ready) return;
    const href = lessonHref(lesson.id, tab, tab === 'topics' ? topicId : undefined);
    window.history.replaceState(null, '', href);
    update((s) => {
      const withTopic = tab === 'topics' && topicId ? markTopicSeen(s, lesson.id, topicId) : s;
      return logActivity(withTopic, `${lesson.title} · ${tabLabel}`, href, Date.now());
    });
  }, [ready, tab, topicId, lesson, tabLabel, update]);

  const info = bulletInfo(lesson.bullets[0] ?? '');
  const complete = isLessonComplete(state, lesson.id);
  const bookmarked = isBookmarked(state, 'lesson', lesson.id);
  const seen = state.lessons[lesson.id]?.topicsSeen ?? [];
  const position = orderedLessons.findIndex((l) => l.id === lesson.id);
  const prev = orderedLessons[position - 1];
  const next = orderedLessons[position + 1];
  const topicIndex = lesson.topics.findIndex((t) => t.id === topic?.id);

  const assistantContext = useMemo(
    () =>
      [
        `Lesson: ${lesson.title}`,
        blockText(lesson.overview),
        ...lesson.topics.map((t) => `## ${t.title}\n${blockText(t.blocks)}`),
        `Summary:\n${lesson.summary.map(plainText).join('\n')}`,
      ].join('\n\n'),
    [lesson],
  );

  const selectTab = (id: TabId) => setTab(id);
  const onTabKey = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : -1;
    if (to < 0 || to >= TABS.length || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    selectTab(TABS[to]!.id);
    document.getElementById(`tab-${TABS[to]!.id}`)?.focus();
  };

  return (
    <AnnotationContext.Provider value={{ annotations: ann.annotations, onOpen: ann.open }}>
      <PageHeader
        title={lesson.title}
        parent={{ href: '/learn/', label: 'Learn' }}
        lead={
          <>
            {info?.domain.title} · {info?.group.title} · about {lesson.minutes} minutes · verified against Microsoft Learn on{' '}
            {lesson.verifiedOn}
          </>
        }
        actions={
          <>
            <button
              type="button"
              className="button"
              aria-pressed={bookmarked}
              onClick={() =>
                update((s) => toggleBookmark(s, { kind: 'lesson', id: lesson.id, title: lesson.title, href: lessonHref(lesson.id), at: Date.now() }))
              }
            >
              <Icon name="bookmark" /> {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button
              type="button"
              className={`button${complete ? '' : ' button-primary'}`}
              aria-pressed={complete}
              onClick={() => update((s) => setLessonComplete(s, lesson.id, !complete, Date.now()))}
            >
              <Icon name="check" /> {complete ? 'Completed' : 'Mark complete'}
            </button>
          </>
        }
      />

      <div className="tabs" role="tablist" aria-label="Lesson sections" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={tab === t.id}
            aria-controls="lesson-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => selectTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="lesson-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} {...ann.containerProps}>
        {tab === 'overview' ? (
          <div className="stack prose">
            <h2 style={{ marginTop: 0 }}>Lesson overview</h2>
            <Blocks blocks={lesson.overview} />
            <h2>Study guide objectives covered</h2>
            <ul>
              {lesson.bullets.map((b) => (
                <li key={b}>{bulletText(b)}</li>
              ))}
            </ul>
            <h2>Learning objectives</h2>
            <p>After this lesson you can:</p>
            <ul>
              {lesson.objectives.map((o, i) => (
                <RichText key={i} as="li" text={o} anchor={`${lesson.id}.obj.${i}`} />
              ))}
            </ul>
            <h2>Prerequisites</h2>
            <ul>
              {lesson.prerequisites.map((o, i) => (
                <RichText key={i} as="li" text={o} anchor={`${lesson.id}.pre.${i}`} />
              ))}
            </ul>
            <p className="small muted">Select any text in a lesson to highlight it or attach a note.</p>
            <div className="button-row">
              <button type="button" className="button button-primary" onClick={() => selectTab('topics')}>
                Start the topics
              </button>
            </div>
          </div>
        ) : null}

        {tab === 'topics' && topic ? (
          <div className="lesson-layout">
            <nav className="topic-nav" aria-label="Topics in this lesson">
              <ol>
                {lesson.topics.map((t, i) => (
                  <li key={t.id}>
                    <button type="button" className="topic-link" aria-current={t.id === topic.id ? 'true' : undefined} onClick={() => setTopicId(t.id)}>
                      <span className="badge">{i + 1}</span>
                      <span>{t.title}</span>
                      {seen.includes(t.id) ? <span className="sr-only"> (read)</span> : null}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <article className="prose">
              <h2 style={{ marginTop: 0 }}>{topic.title}</h2>
              <p className="small muted">Objective: {topic.bullets.map(bulletText).join(' · ')}</p>
              <Blocks blocks={topic.blocks} />
              <p className="small muted">
                Sources checked for this topic:{' '}
                {getSources(topic.sources).map((s, i) => (
                  <span key={s.id}>
                    {i > 0 ? '; ' : ''}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                  </span>
                ))}
              </p>
              <div className="button-row">
                <button type="button" className="button" disabled={topicIndex <= 0} onClick={() => setTopicId(lesson.topics[topicIndex - 1]!.id)}>
                  Previous topic
                </button>
                {topicIndex < lesson.topics.length - 1 ? (
                  <button type="button" className="button button-primary" onClick={() => setTopicId(lesson.topics[topicIndex + 1]!.id)}>
                    Next topic
                  </button>
                ) : (
                  <button type="button" className="button button-primary" onClick={() => selectTab('hands-on')}>
                    Continue to hands-on
                  </button>
                )}
              </div>
            </article>
          </div>
        ) : null}

        {tab === 'hands-on' ? (
          <div className="stack prose">
            <h2 style={{ marginTop: 0 }}>Practical implementation</h2>
            <Blocks blocks={lesson.implementation} />
            <h2>Real-world SOC example</h2>
            <Blocks blocks={lesson.socExample} />
            <DiagramView diagram={lesson.diagram} />
            <h2>Common mistakes and troubleshooting</h2>
            <div className="table-wrap" tabIndex={0} role="region" aria-label="Common mistakes and troubleshooting">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Symptom or mistake</th>
                    <th scope="col">Cause</th>
                    <th scope="col">Fix</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.mistakes.map((m) => (
                    <tr key={m.id}>
                      <RichText as="td" text={m.problem} anchor={`${m.id}.p`} />
                      <RichText as="td" text={m.cause} anchor={`${m.id}.c`} />
                      <RichText as="td" text={m.fix} anchor={`${m.id}.f`} />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {tab === 'scenarios' ? (
          <div className="stack">
            {lesson.scenarios.map((s) => (
              <section key={s.id} className="card prose">
                <h3>{s.title}</h3>
                <RichText as="p" text={s.situation} anchor={`${s.id}.s`} />
                <p>
                  <strong>
                    <RichText text={s.question} />
                  </strong>
                </p>
                <button
                  type="button"
                  className="button"
                  aria-expanded={openScenario[s.id] === true}
                  onClick={() => setOpenScenario((o) => ({ ...o, [s.id]: !o[s.id] }))}
                >
                  {openScenario[s.id] ? 'Hide the analyst response' : 'Show the analyst response'}
                </button>
                {openScenario[s.id] ? (
                  <div className="callout" style={{ marginTop: 'var(--space-3)' }}>
                    <RichText text={s.answer} anchor={`${s.id}.a`} />
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        ) : null}

        {tab === 'labs' ? (
          lesson.labs.length === 0 ? (
            <EmptyState title="No lab is attached to this lesson">
              <Link href="/labs/">Browse all hands-on labs</Link>
            </EmptyState>
          ) : (
            <ul className="list-plain">
              {lesson.labs.map((id) => {
                const lab = getLab(id);
                if (!lab) return null;
                const done = state.labs[id]?.completedAt !== undefined;
                return (
                  <li key={id} className="row">
                    <div className="row-main">
                      <Link className="row-title" href={`/labs/${id}/`}>
                        {lab.title}
                      </Link>
                      <p className="small muted" style={{ margin: 0 }}>
                        {lab.objective}
                      </p>
                    </div>
                    <Badge tone={lab.mode === 'simulation' ? 'action' : 'neutral'}>{lab.mode === 'simulation' ? 'Simulation' : 'Live tenant'}</Badge>
                    {done ? <Badge tone="success">Completed</Badge> : null}
                  </li>
                );
              })}
            </ul>
          )
        ) : null}

        {tab === 'flashcards' ? <Flashcards cards={lesson.flashcards} /> : null}
        {tab === 'check' ? <KnowledgeCheck lesson={lesson} /> : null}

        {tab === 'summary' ? (
          <div className="stack prose">
            <h2 style={{ marginTop: 0 }}>Summary</h2>
            <ul>
              {lesson.summary.map((s, i) => (
                <RichText key={i} as="li" text={s} anchor={`${lesson.id}.sum.${i}`} />
              ))}
            </ul>
            <h2>Exam considerations</h2>
            <p className="small muted">
              These are the concepts and decision points the objective wording points to. They are not actual exam questions.
            </p>
            <ul>
              {lesson.examConsiderations.map((s, i) => (
                <RichText key={i} as="li" text={s} anchor={`${lesson.id}.exam.${i}`} />
              ))}
            </ul>
            {lesson.laterChanges && lesson.laterChanges.length > 0 ? (
              <div className="callout callout-warning">
                <span className="callout-label">Product changes to be aware of</span>
                <ul>
                  {lesson.laterChanges.map((s, i) => (
                    <RichText key={i} as="li" text={s} />
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === 'references' ? (
          <div className="stack prose">
            <h2 style={{ marginTop: 0 }}>References</h2>
            <p>
              Microsoft Learn pages this lesson was written from and checked against on {lesson.verifiedOn}. Objectives follow the{' '}
              <a href={course.studyGuide.url} target="_blank" rel="noopener noreferrer">
                {course.studyGuide.title}
              </a>{' '}
              (skills measured as of {course.studyGuide.skillsMeasuredAsOf}).
            </p>
            <ul>
              {getSources(lesson.references).map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                    <span className="sr-only"> (opens Microsoft Learn in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {tab === 'topics' || tab === 'overview' || tab === 'summary' ? (
        <div style={{ marginTop: 'var(--space-5)' }}>
          <Assistant
            context={assistantContext}
            references={getSources(lesson.references)}
            placeholder="Ask about this lesson, for example: when would I choose an NRT rule over a scheduled rule?"
          />
        </div>
      ) : null}

      <nav className="quiz-bar" aria-label="Lesson order" style={{ marginTop: 'var(--space-6)' }}>
        {prev ? <Link href={lessonHref(prev.id)}>← {prev.title}</Link> : <span />}
        {next ? <Link href={lessonHref(next.id)}>{next.title} →</Link> : <span />}
      </nav>
      {ann.ui}
    </AnnotationContext.Provider>
  );
}
