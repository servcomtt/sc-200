'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { course, kqlExercises, labs, lessons } from '@/lib/course';
import { SEARCH_TYPE_LABEL, buildIndex, noteDocs, search, type SearchType } from '@/lib/search';

const TYPES: SearchType[] = ['lesson', 'topic', 'objective', 'kql', 'lab', 'note'];

/** Reads the query passed by the left menu's search box (`?q=`). */
function SearchFromUrl() {
  const q = (useSearchParams().get('q') ?? '').slice(0, 120);
  return <SearchView key={q} initial={q} />;
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchView initial="" />}>
      <SearchFromUrl />
    </Suspense>
  );
}

function SearchView({ initial }: { initial: string }) {
  const { state } = useStudy();
  const [query, setQuery] = useState(initial);
  const [domain, setDomain] = useState('');
  const [type, setType] = useState<SearchType | ''>('');
  const staticDocs = useMemo(() => buildIndex(course, lessons, labs, kqlExercises), []);
  const docs = useMemo(() => [...staticDocs, ...noteDocs(state.annotations, lessons)], [staticDocs, state.annotations]);
  const hits = useMemo(() => search(docs, query, { domain, type }), [docs, query, domain, type]);

  return (
    <>
      <title>{`Search · ${course.shortTitle} Study`}</title>
      <PageHeader title="Search" lead="Search lesson titles and content, study guide objectives, KQL examples, labs and your own notes." />
      <form className="card" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="q">Search for</label>
          <input id="q" type="search" value={query} maxLength={120} onChange={(e) => setQuery(e.target.value)} placeholder="for example: automation rule, DeviceProcessEvents, retention" autoComplete="off" />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="f-domain">Exam domain</label>
            <select id="f-domain" value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="">All domains</option>
              {course.domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-type">Content type</label>
            <select id="f-type" value={type} onChange={(e) => setType(e.target.value as SearchType | '')}>
              <option value="">All content</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {SEARCH_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <section aria-labelledby="results-title" style={{ marginTop: 'var(--space-4)' }}>
        <h2 id="results-title" role="status">
          {query.trim() ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'Results'}
        </h2>
        {!query.trim() ? (
          <EmptyState title="Type a word or phrase to search" />
        ) : hits.length === 0 ? (
          <EmptyState title="Nothing matched">Try fewer words, or clear the filters.</EmptyState>
        ) : (
          <ul className="list-plain card">
            {hits.map((h, i) => (
              <li key={`${h.doc.href}-${i}`} className="row">
                <div className="row-main">
                  <Link className="row-title" href={h.doc.href}>
                    {h.doc.title}
                  </Link>
                  <p className="small muted" style={{ margin: 0 }}>
                    {h.doc.context}
                  </p>
                  <p className="small" style={{ margin: 0 }}>
                    {h.snippet}
                  </p>
                </div>
                <Badge>{SEARCH_TYPE_LABEL[h.doc.type]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
