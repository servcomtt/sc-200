'use client';

import Link from 'next/link';
import { useStudy } from '@/components/StudyProvider';
import { Badge, PageHeader } from '@/components/ui';
import { bulletInfo, course, labs } from '@/lib/course';

export default function LabsPage() {
  const { state } = useStudy();
  return (
    <>
      <title>{`Labs · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Hands-on labs"
        lead="Live-tenant labs give you verified steps to perform in your own Microsoft security environment. Simulation labs run entirely in this app on synthetic data. Nothing here connects to a tenant or reports a live deployment."
      />
      <ul className="list-plain card">
        {labs.map((lab) => {
          const p = state.labs[lab.id];
          const done = p?.completedAt !== undefined;
          const info = bulletInfo(lab.bullets[0] ?? '');
          return (
            <li key={lab.id} className="row">
              <div className="row-main">
                <Link className="row-title" href={`/labs/${lab.id}/`}>
                  {lab.title}
                </Link>
                <p className="small muted" style={{ margin: 0 }}>
                  {info?.domain.title} · about {lab.minutes} minutes · {lab.steps.length} steps
                </p>
              </div>
              <Badge tone={lab.mode === 'simulation' ? 'action' : 'neutral'}>{lab.mode === 'simulation' ? 'Simulation (synthetic data)' : 'Live tenant required'}</Badge>
              {done ? <Badge tone="success">Completed</Badge> : p && p.stepsDone.length > 0 ? <Badge tone="warning">{p.stepsDone.length}/{lab.steps.length} steps</Badge> : <Badge>Not started</Badge>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
