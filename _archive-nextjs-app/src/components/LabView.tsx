'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { bulletText, getLab, getSources, kqlExercises } from '@/lib/course';
import { isBookmarked, logActivity, toggleBookmark, toggleLabStep } from '@/lib/storage';
import { Blocks, RichText } from './Blocks';
import { useStudy } from './StudyProvider';
import { Badge, EmptyState, Icon, PageHeader, ProgressBar } from './ui';

export function LabView({ labId }: { labId: string }) {
  const lab = getLab(labId);
  const { state, update, ready } = useStudy();

  useEffect(() => {
    if (ready && lab) update((s) => logActivity(s, `Lab · ${lab.title}`, `/labs/${lab.id}/`, Date.now()));
  }, [ready, lab, update]);

  if (!lab) return <EmptyState title="Lab not found" />;
  const done = state.labs[lab.id]?.stepsDone ?? [];
  const bookmarked = isBookmarked(state, 'lab', lab.id);
  const exercises = kqlExercises.filter((e) => lab.kqlExercises?.includes(e.id));

  return (
    <>
      <PageHeader
        title={lab.title}
        parent={{ href: '/labs/', label: 'Hands-on labs' }}
        lead={`About ${lab.minutes} minutes`}
        actions={
          <button
            type="button"
            className="button"
            aria-pressed={bookmarked}
            onClick={() => update((s) => toggleBookmark(s, { kind: 'lab', id: lab.id, title: lab.title, href: `/labs/${lab.id}/`, at: Date.now() }))}
          >
            <Icon name="bookmark" /> {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        }
      />
      <div className="stack prose">
        {lab.mode === 'simulation' ? (
          <div className="callout">
            <span className="callout-label">Simulation lab</span>
            This lab runs in the KQL simulator on synthetic data inside this app. No query is sent to Microsoft Sentinel or Microsoft
            Defender XDR, and completing it does not change any tenant.
          </div>
        ) : (
          <div className="callout callout-warning">
            <span className="callout-label">Live tenant required</span>
            You perform these steps in your own lab tenant. This app cannot see your environment: the expected results describe what
            the documented procedure produces, and you confirm them yourself with the validation steps. Use a non-production tenant.
          </div>
        )}

        <h2>Lab objective</h2>
        <p>{lab.objective}</p>
        <p className="small muted">Study guide objectives: {lab.bullets.map(bulletText).join(' · ')}</p>

        <h2>SOC scenario</h2>
        <RichText as="p" text={lab.scenario} />

        <h2>Prerequisites</h2>
        <ul>
          {lab.prerequisites.map((p, i) => (
            <RichText key={i} as="li" text={p} />
          ))}
        </ul>

        <h2>Licensing and permissions</h2>
        <ul>
          {lab.licensing.map((p, i) => (
            <RichText key={i} as="li" text={p} />
          ))}
        </ul>

        <h2>Environment setup</h2>
        <Blocks blocks={lab.setup} />

        <h2>Steps</h2>
        <p className="small muted">
          {done.length} of {lab.steps.length} steps marked done
        </p>
        <ProgressBar value={(done.length / Math.max(1, lab.steps.length)) * 100} label="Lab progress" />
        <ol className="list-plain stack">
          {lab.steps.map((step, i) => {
            const checked = done.includes(step.id);
            return (
              <li key={step.id} className="card">
                <h3>
                  Step {i + 1}: {step.title}
                </h3>
                <Blocks blocks={step.blocks} />
                <p>
                  <strong>Expected result: </strong>
                  <RichText text={step.expected} />
                </p>
                <label className="field-inline" style={{ fontWeight: 600 }}>
                  <input type="checkbox" checked={checked} onChange={() => update((s) => toggleLabStep(s, lab.id, step.id, lab.steps.length, Date.now()))} />
                  I completed step {i + 1}
                </label>
              </li>
            );
          })}
        </ol>

        {exercises.length > 0 ? (
          <>
            <h2>KQL exercises for this lab</h2>
            <ul className="list-plain">
              {exercises.map((e) => (
                <li key={e.id} className="row">
                  <div className="row-main">
                    <Link className="row-title" href={`/kql/#${e.id}`}>
                      {e.title}
                    </Link>
                  </div>
                  {state.kql[e.id]?.solvedAt ? <Badge tone="success">Solved</Badge> : <Badge>Not solved</Badge>}
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h2>Validation</h2>
        <ul>
          {lab.validation.map((p, i) => (
            <RichText key={i} as="li" text={p} />
          ))}
        </ul>

        <h2>Troubleshooting</h2>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Troubleshooting">
          <table>
            <thead>
              <tr>
                <th scope="col">Symptom</th>
                <th scope="col">Cause</th>
                <th scope="col">Fix</th>
              </tr>
            </thead>
            <tbody>
              {lab.troubleshooting.map((m) => (
                <tr key={m.id}>
                  <RichText as="td" text={m.problem} />
                  <RichText as="td" text={m.cause} />
                  <RichText as="td" text={m.fix} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Cleanup and cost</h2>
        <ul>
          {lab.cleanup.map((p, i) => (
            <RichText key={i} as="li" text={p} />
          ))}
        </ul>

        <h2>References</h2>
        <ul>
          {getSources(lab.refs).map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
