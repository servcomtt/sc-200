'use client';

import Link from 'next/link';
import { lessonHref, orderedLessons, isLessonComplete } from '@/lib/course';
import { Icon } from './ui';
import { useStudy } from './StudyProvider';

/**
 * StudyPath — Lesson sequence navigation component.
 *
 * Shows the current lesson's position in the overall study path with:
 * - A progress bar showing overall completion
 * - Previous/Next lesson links with titles
 * - Lesson position indicator (e.g., "Lesson 5 of 20")
 */
export function StudyPath({ lessonId }: { lessonId: string }) {
  const { state } = useStudy();
  const position = orderedLessons.findIndex((l) => l.id === lessonId);
  if (position === -1) return null;

  const prev = orderedLessons[position - 1];
  const next = orderedLessons[position + 1];
  const total = orderedLessons.length;
  const completed = orderedLessons.filter((l) => isLessonComplete(state, l.id)).length;

  return (
    <nav className="studypath" aria-label="Lesson navigation">
      {/* Progress bar */}
      <div className="studypath-progress">
        <div className="studypath-progress-label">
          <span>Lesson {position + 1} of {total}</span>
          <span className="muted">{completed} completed</span>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={total}>
          <div className="progress-fill" style={{ width: `${(completed / total) * 100}%` }} />
        </div>
      </div>

      {/* Prev/Next navigation */}
      <div className="studypath-nav">
        {prev ? (
          <Link href={lessonHref(prev.id)} className="studypath-link studypath-link--prev">
            <Icon name="arrow-left" />
            <span className="studypath-link-text">
              <span className="studypath-link-label">Previous</span>
              <span className="studypath-link-title">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}

        {next ? (
          <Link href={lessonHref(next.id)} className="studypath-link studypath-link--next">
            <span className="studypath-link-text">
              <span className="studypath-link-label">Next</span>
              <span className="studypath-link-title">{next.title}</span>
            </span>
            <Icon name="arrow-right" />
          </Link>
        ) : (
          <div className="studypath-finish">
            <Icon name="check" />
            <span>End of course</span>
          </div>
        )}
      </div>
    </nav>
  );
}

