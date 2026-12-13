'use client';

import { useMemo, useState } from 'react';
import { getSources } from '@/lib/course';
import { shuffledOptionIds } from '@/lib/exam';
import { isAnswered, isCorrect } from '@/lib/scoring';
import { recordAnswer, recordCheck, setFlashcard } from '@/lib/storage';
import type { Diagram, Flashcard, Lesson, Response } from '@/lib/types';
import { RichText } from './Blocks';
import { QuestionCard } from './QuestionCard';
import { useStudy } from './StudyProvider';
import { EmptyState } from './ui';

export function DiagramView({ diagram }: { diagram: Diagram }) {
  return (
    <figure style={{ margin: 0 }}>
      <h3>{diagram.title}</h3>
      <ol className="diagram" style={{ listStyle: 'none', padding: 0 }}>
        {diagram.steps.map((s, i) => (
          <li key={i} style={{ margin: 0 }}>
            <div className="diagram-step">
              <span className="diagram-num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <strong>{s.label}</strong>
                <RichText as="div" className="small" text={s.detail} />
              </div>
            </div>
            {i < diagram.steps.length - 1 ? (
              <div className="diagram-arrow" aria-hidden="true">
                ↓
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="small muted">
        Original illustration created for this course, not a Microsoft diagram. {diagram.caption} Based on:{' '}
        {getSources(diagram.sources).map((s, i) => (
          <span key={s.id}>
            {i > 0 ? '; ' : ''}
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
            </a>
          </span>
        ))}
        .
      </figcaption>
    </figure>
  );
}

export function Flashcards({ cards }: { cards: Flashcard[] }) {
  const { state, update } = useStudy();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [onlyReview, setOnlyReview] = useState(false);
  const deck = onlyReview ? cards.filter((c) => state.flashcards[c.id] !== 'know') : cards;
  const card = deck[Math.min(index, deck.length - 1)];
  const known = cards.filter((c) => state.flashcards[c.id] === 'know').length;

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((i) => (deck.length === 0 ? 0 : (Math.min(i, deck.length - 1) + delta + deck.length) % deck.length));
  };

  return (
    <div className="stack" style={{ maxWidth: '40rem' }}>
      <div className="quiz-bar">
        <span>
          {known} of {cards.length} marked as known
        </span>
        <label className="field-inline" style={{ fontWeight: 400 }}>
          <input
            type="checkbox"
            checked={onlyReview}
            onChange={(e) => {
              setOnlyReview(e.target.checked);
              setIndex(0);
              setFlipped(false);
            }}
          />
          Only cards I still need to review
        </label>
      </div>
      {!card ? (
        <EmptyState title="No cards left to review">You have marked every card in this lesson as known.</EmptyState>
      ) : (
        <>
          <button type="button" className="flashcard" onClick={() => setFlipped((f) => !f)} aria-live="polite">
            <span className="flashcard-side">{flipped ? 'Answer' : 'Question'} · tap to flip</span>
            <RichText className="flashcard-text" text={flipped ? card.back : card.front} />
          </button>
          <div className="quiz-bar">
            <span className="muted small">
              Card {Math.min(index, deck.length - 1) + 1} of {deck.length}
            </span>
            <div className="button-row">
              <button type="button" className="button" onClick={() => go(-1)}>
                Previous
              </button>
              <button type="button" className="button" onClick={() => go(1)}>
                Next
              </button>
            </div>
          </div>
          <div className="button-row">
            <button
              type="button"
              className="button"
              aria-pressed={state.flashcards[card.id] === 'know'}
              onClick={() => {
                update((s) => setFlashcard(s, card.id, 'know'));
                if (!onlyReview) go(1);
                else setFlipped(false);
              }}
            >
              I know this
            </button>
            <button
              type="button"
              className="button"
              aria-pressed={state.flashcards[card.id] === 'review'}
              onClick={() => {
                update((s) => setFlashcard(s, card.id, 'review'));
                go(1);
              }}
            >
              Review again later
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function KnowledgeCheck({ lesson }: { lesson: Lesson }) {
  const { state, update } = useStudy();
  const questions = lesson.knowledgeCheck;
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const orders = useMemo(
    () => Object.fromEntries(questions.map((q) => [q.id, shuffledOptionIds(q, 1000 + run)])),
    [questions, run],
  );

  const q = questions[index];
  const history = state.lessons[lesson.id]?.checks ?? [];
  if (!q) return <EmptyState title="This lesson has no knowledge check yet" />;

  const score = questions.filter((x) => isCorrect(x, responses[x.id] ?? null)).length;

  const submit = () => {
    const now = Date.now();
    const ok = isCorrect(q, responses[q.id] ?? null);
    setRevealed((r) => ({ ...r, [q.id]: true }));
    update((s) => recordAnswer(s, q.id, ok, now));
  };

  const next = () => {
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    update((s) => recordCheck(s, lesson.id, score, questions.length, Date.now()));
    setFinished(true);
  };

  const restart = () => {
    setRun((r) => r + 1);
    setIndex(0);
    setResponses({});
    setRevealed({});
    setFinished(false);
  };

  if (finished) {
    const missed = questions.filter((x) => !isCorrect(x, responses[x.id] ?? null));
    return (
      <div className="stack">
        <div className="card" role="status">
          <h3>
            Knowledge check result: {score} of {questions.length} correct
          </h3>
          {missed.length === 0 ? (
            <p>Every answer was correct.</p>
          ) : (
            <>
              <p>Review these objectives before moving on:</p>
              <ul>
                {missed.map((m) => (
                  <li key={m.id}>
                    <RichText text={m.stem} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="button-row">
            <button type="button" className="button button-primary" onClick={restart}>
              Retake the knowledge check
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isRevealed = revealed[q.id] === true;
  return (
    <div className="stack">
      <div className="quiz-bar">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        {history.length > 0 ? (
          <span className="muted small">
            Last result: {history[history.length - 1]!.score}/{history[history.length - 1]!.total}
          </span>
        ) : null}
      </div>
      <QuestionCard
        key={`${q.id}-${run}`}
        question={q}
        number={index + 1}
        response={responses[q.id] ?? null}
        onChange={(r) => setResponses((all) => ({ ...all, [q.id]: r }))}
        revealed={isRevealed}
        order={orders[q.id] ?? []}
      />
      <div className="button-row">
        {!isRevealed ? (
          <button
            type="button"
            className="button button-primary"
            disabled={!isAnswered(q, responses[q.id] ?? (q.kind === 'order' ? { kind: 'order', order: orders[q.id] ?? [] } : null))}
            onClick={() => {
              if (q.kind === 'order' && !responses[q.id]) setResponses((all) => ({ ...all, [q.id]: { kind: 'order', order: orders[q.id] ?? [] } }));
              submit();
            }}
          >
            Check answer
          </button>
        ) : (
          <button type="button" className="button button-primary" onClick={next}>
            {index < questions.length - 1 ? 'Next question' : 'Finish knowledge check'}
          </button>
        )}
      </div>
    </div>
  );
}
