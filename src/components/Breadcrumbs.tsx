'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getBreadcrumbs } from '@/lib/navigation';

/**
 * Breadcrumb navigation component.
 *
 * Reads the current pathname and generates a breadcrumb trail showing the user's
 * position in the course hierarchy (e.g., Home > Learn > Domain 1 > Lesson Title).
 * Placed below the top bar in AppShell.
 */
export function Breadcrumbs() {
  const pathname = usePathname() ?? '/';
  const crumbs = getBreadcrumbs(pathname);

  // Don't show breadcrumbs on the dashboard (single crumb)
  if (crumbs.length <= 1) {
    return null;
  }

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          if (isLast) {
            return (
              <li key={crumb.label} aria-current="page">
                <span className="breadcrumb-current">{crumb.label}</span>
              </li>
            );
          }
          return (
            <li key={crumb.label}>
              {crumb.href ? (
                <Link href={crumb.href}>{crumb.label}</Link>
              ) : (
                <span>{crumb.label}</span>
              )}
              <span className="breadcrumb-separator" aria-hidden="true">
                /
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

