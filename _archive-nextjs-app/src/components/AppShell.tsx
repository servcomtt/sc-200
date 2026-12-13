'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { course, getLesson, lessonHref, lessonsInDomain, progressOf } from '@/lib/course';
import { setPrefs } from '@/lib/storage';
import { Icon } from './ui';
import { useStudy } from './StudyProvider';

const NAV = [
  { href: '/', label: 'Dashboard', icon: 'home' },
  { href: '/learn/', label: 'Learn', icon: 'book' },
  { href: '/practice/', label: 'Practice', icon: 'target' },
  { href: '/review/', label: 'Review', icon: 'review' },
  { href: '/progress/', label: 'Progress', icon: 'chart' },
  { href: '/labs/', label: 'Labs', icon: 'flask' },
  { href: '/kql/', label: 'KQL lab', icon: 'code' },
  { href: '/search/', label: 'Search', icon: 'search' },
  { href: '/notes/', label: 'Notes', icon: 'note' },
];

/** Left menu: overview links, then the exam domains, then the study tools. */
const SIDE_OVERVIEW = [
  { href: '/', label: 'Dashboard', badge: 'D' },
  { href: '/learn/', label: 'Learn', badge: 'L' },
];
const SIDE_TOOLS = [
  { href: '/practice/', label: 'Practice', badge: 'P' },
  { href: '/review/', label: 'Review', badge: 'R' },
  { href: '/progress/', label: 'Progress', badge: 'Pr' },
  { href: '/labs/', label: 'Labs', badge: 'La' },
  { href: '/kql/', label: 'KQL lab', badge: 'K' },
  { href: '/notes/', label: 'Notes', badge: 'N' },
];

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const { state, update, saved } = useStudy();
  const router = useRouter();
  const [railOpen, setRailOpen] = useState(true);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const [toggled, setToggled] = useState<{ path: string; id: string | null } | null>(null);

  const lessonId = pathname.startsWith('/learn/') ? pathname.split('/')[2] : undefined;
  const currentDomain = lessonId ? (getLesson(lessonId)?.groupId.split('.')[0] ?? null) : null;
  // A manual toggle holds until the route changes; then the current lesson's domain opens.
  const openDomain = toggled && toggled.path === pathname ? toggled.id : currentDomain;
  const sideActive = (href: string) => (href === '/learn/' ? pathname === href : isActive(pathname, href));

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

  const sideLink = (n: { href: string; label: string; badge: string }) => (
    <li key={n.href}>
      <Link href={n.href} className="side-item" aria-current={sideActive(n.href) ? 'page' : undefined}>
        <span className="side-badge" aria-hidden="true">{n.badge}</span>
        <span className="side-label">{n.label}</span>
      </Link>
    </li>
  );
  const [menuOpen, setMenuOpen] = useState(false);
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
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-label="More destinations"
            aria-expanded={menuOpen}
            aria-controls="more-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name="menu" />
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
          <p className="side-heading" id="side-overview">Overview</p>
          <ul aria-labelledby="side-overview">{SIDE_OVERVIEW.map(sideLink)}</ul>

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
                          <Link href={lessonHref(l.id)} className="side-subitem" aria-current={l.id === lessonId ? 'page' : undefined}>
                            {l.title}
                            {state.lessons[l.id]?.completedAt !== undefined ? <span className="sr-only"> (complete)</span> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <p className="side-heading" id="side-tools">Study tools</p>
          <ul aria-labelledby="side-tools">{SIDE_TOOLS.map(sideLink)}</ul>
        </div>
        <Link href="/progress/#settings-title" className="side-footer">
          Settings &amp; Accessibility
        </Link>
      </nav>

      {menuOpen ? (
        <nav id="more-menu" className="more-menu" aria-label="More destinations">
          <ul>
            {NAV.slice(4).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="nav-link" aria-current={isActive(pathname, n.href) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                  <Icon name={n.icon} />
                  <span>{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <main id="main" className="main" tabIndex={-1}>
        {!saved ? (
          <p className="callout callout-warning" role="alert">
            <strong>Progress is not being saved.</strong> The browser refused to store data. Free up site storage or leave private
            browsing, then export a backup from Progress.
          </p>
        ) : null}
        {children}
      </main>

      <nav className="mobilenav" aria-label="Primary">
        {NAV.slice(0, 4).map((n) => (
          <Link key={n.href} href={n.href} className="mobilenav-link" aria-current={isActive(pathname, n.href) ? 'page' : undefined}>
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
