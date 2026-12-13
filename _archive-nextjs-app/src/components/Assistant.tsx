'use client';

import { useState } from 'react';
import { useStudy } from './StudyProvider';

interface Props {
  /** Curriculum text the model is told to answer from. */
  context: string;
  /** Titles and URLs of the Microsoft Learn sources for this context. */
  references: { title: string; url: string }[];
  placeholder: string;
}

const MAX_CONTEXT = 8000;

/**
 * Optional study assistant. Off by default; the learner supplies an
 * Ollama-compatible endpoint in Progress > Settings. Only the lesson text
 * shown on screen and the typed question are sent, and only to that endpoint.
 * Answers are model-generated and labelled as unverified.
 */
export function Assistant({ context, references, placeholder }: Props) {
  const { state } = useStudy();
  const { assistantEnabled, assistantUrl, assistantModel } = state.prefs;
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!assistantEnabled) return null;

  const ask = async () => {
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setError('');
    setAnswer('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 60_000);
    try {
      const res = await fetch(`${assistantUrl.replace(/\/+$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: assistantModel,
          stream: false,
          messages: [
            {
              role: 'system',
              content:
                'You are a study assistant for the Microsoft SC-200 exam. Answer only from the COURSE MATERIAL below. ' +
                'If the material does not cover the question, say so and suggest which Microsoft Learn reference to read. ' +
                'Never invent product features, KQL syntax, URLs or citations. Keep answers short.\n\nCOURSE MATERIAL:\n' +
                context.slice(0, MAX_CONTEXT) +
                '\n\nREFERENCES:\n' +
                references.map((r) => `- ${r.title}: ${r.url}`).join('\n'),
            },
            { role: 'user', content: q.slice(0, 2000) },
          ],
        }),
      });
      if (!res.ok) throw new Error(`The assistant endpoint answered with HTTP ${res.status}.`);
      const data: unknown = await res.json();
      const content =
        typeof data === 'object' && data !== null && 'message' in data && typeof (data as { message?: { content?: unknown } }).message?.content === 'string'
          ? (data as { message: { content: string } }).message.content
          : '';
      if (!content) throw new Error('The assistant endpoint returned no answer.');
      setAnswer(content);
    } catch (e) {
      setError(
        e instanceof Error && e.name !== 'AbortError'
          ? `${e.message} Check the endpoint and model in Progress > Settings.`
          : 'The assistant did not answer in time. Check that the endpoint is running.',
      );
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  };

  return (
    <section className="card stack" aria-labelledby="assistant-title">
      <h3 id="assistant-title">Study assistant (optional)</h3>
      <p className="small muted">
        Uses the model you configured ({assistantModel} at {assistantUrl}). It is given this page&apos;s lesson text and your
        question, nothing else.
      </p>
      <div className="field">
        <label htmlFor="assistant-q">Your question</label>
        <textarea id="assistant-q" value={question} maxLength={2000} placeholder={placeholder} onChange={(e) => setQuestion(e.target.value)} />
      </div>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={ask} disabled={busy || !question.trim()}>
          {busy ? 'Asking…' : 'Ask'}
        </button>
      </div>
      {error ? (
        <p className="callout callout-danger" role="alert">
          {error}
        </p>
      ) : null}
      {answer ? (
        <div className="callout" role="status">
          <span className="callout-label">Model-generated answer, not verified</span>
          <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>
          <p className="small muted">Check anything important against the lesson and its Microsoft Learn references.</p>
        </div>
      ) : null}
    </section>
  );
}
