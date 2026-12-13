/**
 * Navigation configuration for the SC-200 Study Buddy app.
 *
 * All navigation items are defined here in a single data-driven config so the
 * side nav, top bar, mobile nav, and breadcrumbs can all derive from the same
 * source. To add or remove a page, edit only this file.
 */

import { course } from '@/content';
import { getLesson } from '@/lib/course';

// ── Types ────────────────────────────────────────────────────────────────────

export interface NavItem {
  /** Stable route prefix — used for active-state matching. */
  href: string;
  /** Display label. */
  label: string;
  /** Icon name for the Icon component. */
  icon: string;
  /** Short badge letter for the side nav. */
  badge: string;
}

export interface NavGroup {
  /** Group heading shown in the side nav. */
  label: string;
  items: NavItem[];
}

// ── Navigation Groups ────────────────────────────────────────────────────────

/** Primary study actions — always visible in the side nav. */
export const STUDY_GROUP: NavGroup = {
  label: 'Study',
  items: [
    { href: '/learn/', label: 'Learn', icon: 'book', badge: 'L' },
    { href: '/practice/', label: 'Practice', icon: 'target', badge: 'P' },
    { href: '/flashcards/', label: 'Flashcards', icon: 'target', badge: 'Fc' },
  ],
};

/** Progress tracking — always visible in the side nav. */
export const TRACK_GROUP: NavGroup = {
  label: 'Track',
  items: [
    { href: '/progress/', label: 'Progress', icon: 'chart', badge: 'Pr' },
    { href: '/review/', label: 'Review', icon: 'review', badge: 'R' },
    { href: '/notes/', label: 'Notes', icon: 'note', badge: 'N' },
  ],
};

/** Reference and utility tools — collapsible in the side nav. */
export const MORE_GROUP: NavGroup = {
  label: 'More',
  items: [
    { href: '/labs/', label: 'Labs', icon: 'flask', badge: 'La' },
    { href: '/kql/', label: 'KQL lab', icon: 'code', badge: 'K' },
    { href: '/summary/', label: 'Summary', icon: 'book', badge: 'S' },
    { href: '/search/', label: 'Search', icon: 'search', badge: 'Sc' },
    { href: '/glossary/', label: 'Glossary', icon: 'book', badge: 'G' },
  ],
};

/** All groups in side nav order. */
export const NAV_GROUPS: NavGroup[] = [STUDY_GROUP, TRACK_GROUP, MORE_GROUP];

/** Flat array of all nav items (for mobile nav, menus, etc.). */
export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Dashboard is special — it appears at the top of the side nav, not in a group. */
export const DASHBOARD_ITEM: NavItem = {
  href: '/',
  label: 'Dashboard',
  icon: 'home',
  badge: 'D',
};

// ── Breadcrumb Helpers ───────────────────────────────────────────────────────

export interface BreadcrumbCrumb {
  label: string;
  href?: string;
}

/**
 * Generate breadcrumbs for a given pathname.
 * Returns an array of { label, href? } — the last item has no href (current page).
 */
export function getBreadcrumbs(pathname: string): BreadcrumbCrumb[] {
  // Dashboard
  if (pathname === '/') {
    return [{ label: 'Dashboard' }];
  }

  // Learn page (lesson list)
  if (pathname === '/learn/' || pathname === '/learn') {
    return [
      { label: 'Home', href: '/' },
      { label: 'Learn' },
    ];
  }

  // Learn page with domain anchor
  if (pathname.startsWith('/learn/#dom-')) {
    const domainId = pathname.split('#dom-')[1].split('/')[0];
    const domain = course.domains.find((d) => d.id === domainId);
    return [
      { label: 'Home', href: '/' },
      { label: 'Learn', href: '/learn/' },
      { label: domain ? domain.title : domainId },
    ];
  }

  // Lesson page: /learn/:lessonId
  if (pathname.startsWith('/learn/')) {
    const parts = pathname.split('/');
    const lessonId = parts[2];
    const lesson = getLesson(lessonId);
    if (lesson) {
      const domainId = lesson.groupId.split('.')[0];
      const domain = course.domains.find((d) => d.id === domainId);
      return [
        { label: 'Home', href: '/' },
        { label: 'Learn', href: '/learn/' },
        { label: domain ? domain.title : domainId, href: `/learn/#dom-${domainId}` },
        { label: lesson.title },
      ];
    }
  }

  // Simple page lookup
  const page = ALL_NAV_ITEMS.find((n) => pathname.startsWith(n.href));
  if (page) {
    return [
      { label: 'Home', href: '/' },
      { label: page.label },
    ];
  }

  // Fallback
  return [{ label: 'Home', href: '/' }, { label: pathname }];
}

// ── Active State Helpers ─────────────────────────────────────────────────────

/**
 * Check if a nav item is active for the given pathname.
 * Dashboard (/) is exact-match; all others are prefix-match.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname.startsWith(href);
}

// ── Mobile Nav ───────────────────────────────────────────────────────────────

/** Primary mobile bottom bar items (5 items including "More" drawer trigger). */
export const MOBILE_NAV_ITEMS: (NavItem & { isDrawer?: boolean })[] = [
  { href: '/', label: 'Dashboard', icon: 'home', badge: 'D' },
  { href: '/learn/', label: 'Learn', icon: 'book', badge: 'L' },
  { href: '/practice/', label: 'Practice', icon: 'target', badge: 'P' },
  { href: '/progress/', label: 'Progress', icon: 'chart', badge: 'Pr' },
  { href: '#', label: 'More', icon: 'menu', badge: 'M', isDrawer: true },
];

/** All items for the mobile "More" drawer, grouped. */
export const MOBILE_DRAWER_ITEMS = [
  DASHBOARD_ITEM,
  ...ALL_NAV_ITEMS,
];

