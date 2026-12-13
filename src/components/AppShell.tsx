'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { course, getLesson, lessonHref, lessonsInDomain, progressOf } from '@/lib/course';
import { setPrefs } from '@/lib/storage';
import { Icon } from './ui';
import { ErrorBoundary } from './ErrorBoundary';
import { Breadcrumbs } from './Breadcrumbs';
import { useStudy } from './StudyProvider';
import {
  NAV_GROUPS,
  DASHBOARD_ITEM,
  isNavItemActive,
  type NavItem,
} from '@/lib/navigation';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const { state, update, saved } = useStudy();
  const router = useRouter();
  const [railOpen, setRailOpen] = useState(true);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const [toggled, setToggled] = useState<{ path: string; id: string | null } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const lessonId = pathname.startsWith('/learn/') ? pathname.split('/')[2] : undefined;
  const currentDomain = lessonId ? (getLesson(lessonId)?.groupId.split('.')[0] ?? null) : null;
  // A manual toggle holds until the route changes; then the current lesson's domain opens.
  const openDomain = toggled && toggled.path === pathname ? toggled.id : currentDomain;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (!searchRef.current || searchRef.current.offsetParent === null) return;
      e.preventDefault();
      searchRef.current.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const sideLink = (n: NavItem) => (
    <li key={n.href}>
      <Link
        href={n.href}
        className="side-item"
        aria-current={isNavItemActive(pathname, n.href) ? 'page' : undefined}
      >
        <span className="side-badge" aria-hidden="true">{n.badge}</span>
        <span className="side-label">{n.label}</span>
      </Link>
    </li>
  );

  const theme = state.prefs.theme;
  const nextTheme = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';

  return (
    <div className={`shell${railOpen ? '' : ' shell-collapsed'}`}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="topbar">
        <button
          type="button"
          className="icon-button rail-toggle"
          aria-label={railOpen ? 'Collapse navigation' : 'Expand navigation'}
          aria-expanded={railOpen}
          onClick={() => setRailOpen((v) => !v)}
        >
          <Icon name="menu" />
        </button>
        <Link className="brand" href="/">
          <span className="brand-code">{course.examCode}</span>
          <span className="brand-title">Security Operations Analyst</span>
        </Link>
        <div className="topbar-actions">
          <button
            type="button"
            className="button button-quiet"
            onClick={() => update((s) => setPrefs(s, { theme: nextTheme }))}
            aria-label={`Theme: ${theme}. Switch to ${nextTheme}.`}
          >
            Theme: {theme}
          </button>
        </div>
      </header>

      <nav className="sidenav" aria-label="Main">
        <form
          className="side-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            router.push(q ? `/search/?q=${encodeURIComponent(q)}` : '/search/');
          }}
        >
          <label className="sr-only" htmlFor="side-q">
            Search the course
          </label>
          <input
            id="side-q"
            ref={searchRef}
            type="search"
            value={query}
            maxLength={120}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the course… ( / )"
            autoComplete="off"
            aria-keyshortcuts="/"
          />
        </form>
        <div className="side-scroll">
          {/* Dashboard — always at top */}
          <ul>
            {sideLink(DASHBOARD_ITEM)}
          </ul>

          {/* Domains */}
          <p className="side-heading" id="side-domains">Domains</p>
          <ul aria-labelledby="side-domains">
            {course.domains.map((d, i) => {
              const list = lessonsInDomain(d.id);
              const open = openDomain === d.id;
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    className={`side-item side-domain${open ? ' is-open' : ''}`}
                    aria-expanded={open}
                    aria-controls={`side-${d.id}`}
                    onClick={() => setToggled({ path: pathname, id: open ? null : d.id })}
                  >
                    <span className="side-badge" aria-hidden="true">{i + 1}</span>
                    <span className="side-label">{d.title}</span>
                    <span className="side-pct">
                      {progressOf(state, list).percent}%<span className="sr-only"> complete</span>
                    </span>
                    <span className="side-chevron" aria-hidden="true">›</span>
                  </button>
                  {open ? (
                    <ul id={`side-${d.id}`} className="side-sub">
                      <li>
                        <Link href={`/learn/#dom-${d.id}`} className="side-subitem">
                          Overview
                        </Link>
                      </li>
                      {list.map((l) => (
                        <li key={l.id}>
                          <Link
                            href={lessonHref(l.id)}
                            className="side-subitem"
                            aria-current={l.id === lessonId ? 'page' : undefined}
                          >
                            {l.title}
                            {state.lessons[l.id]?.completedAt !== undefined ? (
                              <span className="sr-only"> (complete)</span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {/* Grouped nav: Study, Track, More */}
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="side-group">
              <button
                type="button"
                className="side-group-toggle"
                aria-expanded={group.label === 'More' ? moreOpen : true}
                onClick={() => group.label === 'More' && setMoreOpen((v) => !v)}
              >
                <span className="side-heading">{group.label}</span>
                {group.label === 'More' ? (
                  <span className="side-chevron" aria-hidden="true">›</span>
                ) : null}
              </button>
              <ul className={`side-group-list${group.label === 'More' && !moreOpen ? ' is-collapsed' : ''}`}>
                {group.items.map(sideLink)}
              </ul>
            </div>
          ))}
        </div>
        <Link href="/progress/#settings-title" className="side-footer">
          Settings &amp; Accessibility
        </Link>
      </nav>

      {/* Breadcrumbs below top bar, above main content */}
      <Breadcrumbs />

      <main id="main" className="main" tabIndex={-1}>
        {!saved ? (
          <p className="callout callout-warning" role="alert">
            <strong>Progress is not being saved.</strong> The browser refused to store data. Free up site storage or leave private
            browsing, then export a backup from Progress.
          </p>
        ) : null}
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>

      {/* Mobile nav — 5 items */}
      <nav className="mobilenav" aria-label="Primary">
        <Link
          href="/"
          className="mobilenav-link"
          aria-current={pathname === '/' ? 'page' : undefined}
        >
          <Icon name="home" />
          <span>Dashboard</span>
        </Link>
        <Link
          href="/learn/"
          className="mobilenav-link"
          aria-current={pathname.startsWith('/learn/') && !lessonId ? 'page' : undefined}
        >
          <Icon name="book" />
          <span>Learn</span>
        </Link>
        <Link
          href="/practice/"
          className="mobilenav-link"
          aria-current={pathname.startsWith('/practice/') ? 'page' : undefined}
        >
          <Icon name="target" />
          <span>Practice</span>
        </Link>
        <Link
          href="/progress/"
          className="mobilenav-link"
          aria-current={pathname.startsWith('/progress/') ? 'page' : undefined}
        >
          <Icon name="chart" />
          <span>Progress</span>
        </Link>
        <button
          type="button"
          className="mobilenav-link"
          aria-label="More navigation items"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((v) => !v)}
        >
          <Icon name="menu" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile drawer — full-screen nav overlay */}
      {moreOpen ? (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="mobile-drawer-header">
            <h2 style={{ margin: 0 }}>Navigation</h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Close menu"
              onClick={() => setMoreOpen(false)}
            >
              <Icon name="cross" />
            </button>
          </div>
          <div className="mobile-drawer-body">
            <Link
              href="/"
              className="side-item"
              aria-current={pathname === '/' ? 'page' : undefined}
              onClick={() => setMoreOpen(false)}
            >
              <span className="side-badge" aria-hidden="true">D</span>
              <span className="side-label">Dashboard</span>
            </Link>
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="mobile-drawer-group">
                <p className="side-heading">{group.label}</p>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="side-item"
                    aria-current={isNavItemActive(pathname, item.href) ? 'page' : undefined}
                    onClick={() => setMoreOpen(false)}
                  >
                    <span className="side-badge" aria-hidden="true">{item.badge}</span>
                    <span className="side-label">{item.label}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
