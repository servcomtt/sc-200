'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStudy } from '@/components/StudyProvider';
import { RichText } from '@/components/Blocks';
import { Badge, EmptyState, PageHeader, ProgressBar } from '@/components/ui';
import { course, lessonHref, orderedLessons } from '@/lib/course';
import { setFlashcard } from '@/lib/storage';
import type { Flashcard } from '@/lib/types';

/** Group flashcards by status for spaced repetition */
type CardStatus = 'new' | 'review' | 'know';

function statusOf(state: Record<string, string | undefined>, id: string): CardStatus {
  const v = state[id];
  if (v === 'know') return 'know';
  if (v === 'review') return 'review';
  return 'new';
}

export default function FlashcardsPage() {
  const { state, update } = useStudy();

  /** All flashcards from all lessons, with lesson reference */
  const allCards = useMemo(
    () =>
      orderedLessons.flatMap((lesson) =>
        lesson.flashcards.map((card) => ({ card, lesson }))
      ),
    []
  );

  const [filter, setFilter] = useState<CardStatus | 'all'>('all');
  const [domainFilter, setDomainFilter] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffle, setShuffle] = useState(false);

  /** Filtered deck */
  const deck = useMemo(() => {
    let cards = allCards;
    if (filter !== 'all') {
      cards = cards.filter(({ card }) => statusOf(state.flashcards, card.id) === filter);
    }
    if (domainFilter) {
      cards = cards.filter(({ lesson }) => lesson.groupId.startsWith(domainFilter + '.'));
    }
    if (shuffle) {
      const arr = [...cards];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
    return cards;
  }, [allCards, filter, domainFilter, shuffle, state.flashcards]);

  const card = deck[Math.min(index, deck.length - 1)];

  /** Stats per status */
  const stats = useMemo(() => {
    const counts = { new: 0, review: 0, know: 0 };
    for (const { card } of allCards) {
      counts[statusOf(state.flashcards, card.id)]++;
    }
    return counts;
  }, [allCards, state.flashcards]);

  const known = allCards.filter(({ card }) => state.flashcards[card.id] === 'know').length;
  const progress = allCards.length > 0 ? Math.round((known / allCards.length) * 100) : 0;

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((i) =>
      deck.length === 0
        ? 0
        : (Math.min(i, deck.length - 1) + delta + deck.length) % deck.length
    );
  };

  const markCard = (flashcard: Flashcard, value: 'know' | 'review') => {
    update((s) => setFlashcard(s, flashcard.id, value));
    setFlipped(false);
    go(1);
  };

  return (
    <>
      <title>{`Flashcards · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Flashcards"
        lead={`Study all ${allCards.length} flashcards across ${orderedLessons.length} lessons. Track what you know and focus on what needs review.`}
      />
      <div className="stack">
        {/* Progress overview */}
        <section className="card" aria-labelledby="fc-progress">
          <h2 id="fc-progress" style={{ margin: 0 }}>
            Overall progress
          </h2>
          <div className="row" style={{ gap: 'var(--space-3)' }}>
            <div className="row-main">
              <ProgressBar value={progress} label="Flashcards mastered" />
              <p className="small muted" style={{ margin: 'var(--space-1) 0 0' }}>
                {known} of {allCards.length} marked as known
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap' }}>
              <Badge tone="neutral">{stats.new} new</Badge>
              <Badge tone="action">{stats.review} to review</Badge>
              <Badge tone="success">{stats.know} known</Badge>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="card" aria-labelledby="fc-filters">
          <h2 id="fc-filters" style={{ margin: 0 }}>
            Filters
          </h2>
          <div className="quiz-bar">
            <div className="button-row">
              {(['all', 'new', 'review', 'know'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`button ${filter === f ? 'button-primary' : ''}`}
                  onClick={() => {
                    setFilter(f);
                    setIndex(0);
                    setFlipped(false);
                  }}
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="quiz-bar" style={{ marginTop: 'var(--space-2)' }}>
              <label className="field-inline">
                <input
                  type="checkbox"
                  checked={shuffle}
                  onChange={(e) => {
                    setShuffle(e.target.checked);
                    setIndex(0);
                    setFlipped(false);
                  }}
                />
                Shuffle deck
              </label>
              <select
                className="field"
                value={domainFilter ?? ''}
                onChange={(e) => {
                  setDomainFilter(e.target.value || null);
                  setIndex(0);
                  setFlipped(false);
                }}
                aria-label="Filter by domain"
              >
                <option value="">All domains</option>
                {course.domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Flashcard viewer */}
        <section aria-labelledby="fc-viewer">
          <h2 id="fc-viewer" className="sr-only">
            Flashcard viewer
          </h2>
          {deck.length === 0 ? (
            <EmptyState title="No flashcards match the current filter">
              Try changing the filter or domain to see more cards.
            </EmptyState>
          ) : (
            <div style={{ maxWidth: '40rem' }}>
              {/* Card counter */}
              <p className="small muted">
                Card {Math.min(index, deck.length - 1) + 1} of {deck.length}
              </p>

              {/* Flashcard */}
              {card && (
                <>
                  <button
                    type="button"
                    className="flashcard"
                    onClick={() => setFlipped((f) => !f)}
                    aria-live="polite"
                  >
                    <span className="flashcard-side">
                      {flipped ? 'Answer' : 'Question'} · tap to flip
                    </span>
                    <RichText
                      className="flashcard-text"
                      text={flipped ? card.card.back : card.card.front}
                    />
                  </button>

                  {/* Lesson reference */}
                  <p className="small muted" style={{ textAlign: 'center' }}>
                    <Link href={lessonHref(card.lesson.id, 'flashcards')}>
                      {card.lesson.title}
                    </Link>
                  </p>

                  {/* Navigation */}
                  <div className="quiz-bar">
                    <div className="button-row">
                      <button type="button" className="button" onClick={() => go(-1)}>
                        Previous
                      </button>
                      <button type="button" className="button" onClick={() => go(1)}>
                        Next
                      </button>
                    </div>
                  </div>

                  {/* Mark buttons */}
                  {flipped && (
                    <div className="button-row">
                      <button
                        type="button"
                        className="button"
                        onClick={() => markCard(card.card, 'review')}
                      >
                        Still learning
                      </button>
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => markCard(card.card, 'know')}
                      >
                        I know this
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        {/* Quick links to lesson flashcards */}
        <section className="card" aria-labelledby="fc-lessons">
          <h2 id="fc-lessons">Flashcards by lesson</h2>
          <ul className="list-plain">
            {orderedLessons
              .filter((l) => l.flashcards.length > 0)
              .map((lesson) => {
                const lessonKnown = lesson.flashcards.filter(
                  (c) => state.flashcards[c.id] === 'know'
                ).length;
                return (
                  <li key={lesson.id} className="row">
                    <div className="row-main">
                      <Link href={lessonHref(lesson.id, 'flashcards')}>
                        {lesson.title}
                      </Link>
                      <p className="small muted" style={{ margin: 0 }}>
                        {lessonKnown} of {lesson.flashcards.length} known
                      </p>
                    </div>
                    <Badge
                      tone={
                        lesson.flashcards.length === lessonKnown
                          ? 'success'
                          : lessonKnown === 0
                          ? 'neutral'
                          : 'action'
                      }
                    >
                      {lesson.flashcards.length === lessonKnown
                        ? 'Complete'
                        : `${lessonKnown}/${lesson.flashcards.length}`}
                    </Badge>
                  </li>
                );
              })}
          </ul>
        </section>
      </div>
    </>
  );
}
