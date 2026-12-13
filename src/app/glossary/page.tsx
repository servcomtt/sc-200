'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useStudy } from '@/components/StudyProvider';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { course, orderedLessons } from '@/lib/course';

/**
 * Glossary page — aggregates all flashcards from all lessons as key terms.
 *
 * Provides a searchable, filterable reference for SC-200 terminology.
 * Each term shows the front (term) and back (definition) from flashcards,
 * with a link back to the lesson where it appears.
 */
export default function GlossaryPage() {
  const { state } = useStudy();
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('all');

  // Build glossary entries from all flashcards
  const entries = useMemo(() => {
    const items = [];
    for (const lesson of orderedLessons) {
      const domainId = lesson.groupId.split('.')[0];
      for (const card of lesson.flashcards) {
        items.push({
          term: card.front,
          definition: card.back,
          bullet: card.bullet,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          domainId,
          domainTitle: course.domains.find((d) => d.id === domainId)?.title ?? '',
        });
      }
    }
    // Deduplicate by term (keep first occurrence)
    const seen = new Set();
    return items.filter((item) => {
      const key = item.term.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, []);

  // Filter by domain and search query
  const filtered = useMemo(() => {
    let result = entries;
    if (domainFilter !== 'all') {
      result = result.filter((e) => e.domainId === domainFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (e) => e.term.toLowerCase().includes(q) || e.definition.toLowerCase().includes(q),
      );
    }
    return result;
  }, [entries, domainFilter, query]);

  // Group by first letter
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const entry of filtered) {
      const letter = entry.term.charAt(0).toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(entry);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <>
      <title>{`Glossary · ${course.shortTitle} Study`}</title>
      <PageHeader
        title="Glossary"
        lead="Key terms and definitions from all lessons, organized alphabetically."
      />

      {/* Search and filter */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          <input
            type="search"
            placeholder="Search terms…"
            value={query}
            maxLength={120}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: '1 1 20rem', minWidth: '0' }}
          />
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            style={{ flex: '0 1 auto' }}
          >
            <option value="all">All domains</option>
            {course.domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>
        <p className="small muted" style={{ marginTop: 'var(--space-2)', marginBottom: 0 }}>
          {filtered.length} of {entries.length} terms
        </p>
      </div>

      {/* Glossary entries */}
      {grouped.length === 0 ? (
        <EmptyState title="No terms found">
          Try a different search term or clear the domain filter.
        </EmptyState>
      ) : (
        <div className="stack">
          {grouped.map(([letter, items]) => (
            <section key={letter} className="card">
              <h2 style={{ margin: '0 0 var(--space-3)', fontSize: '1.3rem' }}>
                {letter}
              </h2>
              <ul className="list-plain">
                {items.map((entry) => (
                  <li key={entry.term} className="row">
                    <div className="row-main">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span className="row-title">{entry.term}</span>
                        <Badge tone="neutral">{entry.domainTitle}</Badge>
                      </div>
                      <p style={{ margin: 'var(--space-1) 0 0' }}>{entry.definition}</p>
                      <p className="small muted" style={{ margin: 'var(--space-1) 0 0' }}>
                        <Link href={`/learn/${entry.lessonId}/#flashcards`}>
                          From: {entry.lessonTitle}
                        </Link>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

