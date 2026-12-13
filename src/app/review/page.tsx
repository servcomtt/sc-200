'use client';

import Link from 'next/link';
import { RichText } from '@/components/Blocks';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { bulletText, course, getQuestion, lessonForBullet, lessonHref, lessons } from '@/lib/course';
import { missedQuestionIds } from '@/lib/scoring';
import { toggleBookmark, toggleFlag } from '@/lib/storage';

function QuestionList({ ids, onUnflag }: { ids: string[]; onUnflag?: (id: string) => void }) {
  return (
    <ul className="list-plain">
      {ids.map((id) => {
        const q = getQuestion(id);
        if (!q) return null;
        const l = lessonForBullet(q.bullet);
        return (
          <li key={id} className="row">
            <div className="row-main">
              <RichText text={q.stem} />
              <p className="small muted" style={{ margin: 0 }}>
                {bulletText(q.bullet)}
                {l ? (
                  <>
                    {' · '}
                    <Link href={lessonHref(l.id, 'topics')}>{l.title}</Link>
                  </>
                ) : null}
              </p>
            </div>
            {onUnflag ? (
              <button type="button" className="button button-quiet" onClick={() => onUnflag(id)}>
                Remove flag
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export default function ReviewPage() {
  const { state, update } = useStudy();
  const missed = missedQuestionIds(state).filter((id) => getQuestion(id));
  const flagged = Object.entries(state.questions).filter(([id, p]) => p.flagged && getQuestion(id)).map(([id]) => id);
  const low = Object.entries(state.questions).filter(([id, p]) => p.confidence === 'low' && getQuestion(id)).map(([id]) => id);
  const reviewCards = lessons.flatMap((l) => l.flashcards.filter((c) => state.flashcards[c.id] === 'review').map((c) => ({ card: c, lesson: l })));

  const section = (id: string, title: string, ids: string[], only: string, empty: string, onUnflag?: (id: string) => void) => (
    <section className="card" aria-labelledby={id}>
      <div className="page-header-row">
        <h2 id={id} style={{ margin: 0 }}>
          {title} <Badge>{ids.length}</Badge>
        </h2>
        {ids.length > 0 ? (
          <Link className="button button-primary" href={`/practice/?only=${only}`}>
            Practice these
          </Link>
        ) : null}
      </div>
      {ids.length === 0 ? <EmptyState title={empty} /> : <QuestionList ids={ids} onUnflag={onUnflag} />}
    </section>
  );

  return (
    <>
      <title>{`Review · ${course.shortTitle} Study`}</title>
      <PageHeader title="Review" lead="Questions you missed, flagged or were unsure about, the flashcards you set aside, and your bookmarks." />
      <div className="stack">
        {section('missed-title', 'Missed questions', missed, 'missed', 'No missed questions. A question leaves this list when you next answer it correctly.')}
        {section('flagged-title', 'Flagged questions', flagged, 'flagged', 'No flagged questions.', (id) => update((s) => toggleFlag(s, id)))}
        {section('low-title', 'Low-confidence answers', low, 'low', 'No answers marked low confidence.')}

        <section className="card" aria-labelledby="cards-title">
          <h2 id="cards-title">
            Flashcards to review <Badge>{reviewCards.length}</Badge>
          </h2>
          {reviewCards.length === 0 ? (
            <EmptyState title="No flashcards set aside" />
          ) : (
            <ul className="list-plain">
              {reviewCards.map(({ card, lesson }) => (
                <li key={card.id} className="row">
                  <div className="row-main">
                    <RichText text={card.front} />
                    <p className="small" style={{ margin: 0 }}>
                      <Link href={lessonHref(lesson.id, 'flashcards')}>{lesson.title}</Link>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card" aria-labelledby="bm-title">
          <h2 id="bm-title">
            Bookmarks <Badge>{state.bookmarks.length}</Badge>
          </h2>
          {state.bookmarks.length === 0 ? (
            <EmptyState title="No bookmarks yet">Bookmark lessons, labs and KQL queries to find them here.</EmptyState>
          ) : (
            <ul className="list-plain">
              {state.bookmarks.map((b) => (
                <li key={`${b.kind}-${b.id}`} className="row">
                  <div className="row-main">
                    <Link className="row-title" href={b.href}>
                      {b.title}
                    </Link>
                    {b.query ? <pre className="small" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{b.query}</pre> : null}
                  </div>
                  <Badge>{b.kind === 'kql' ? 'KQL query' : b.kind}</Badge>
                  <button type="button" className="button button-quiet" onClick={() => update((s) => toggleBookmark(s, b))}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
