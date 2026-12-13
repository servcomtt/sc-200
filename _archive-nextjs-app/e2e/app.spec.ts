import { expect, test, type Page } from '@playwright/test';

const STATE_KEY = 'sc200-study-state-v1';
const ROUTES: [string, string][] = [
  ['/', 'Dashboard'],
  ['/learn/', 'Learn'],
  ['/practice/', 'Practice'],
  ['/review/', 'Review'],
  ['/progress/', 'Progress'],
  ['/labs/', 'Labs'],
  ['/kql/', 'KQL'],
  ['/search/', 'Search'],
  ['/notes/', 'Notes'],
];

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

test.describe('navigation', () => {
  test('every primary route renders a heading without console errors', async ({ page }) => {
    const errors = trackErrors(page);
    for (const [path, heading] of ROUTES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(new RegExp(heading, 'i'));
    }
    expect(errors).toEqual([]);
  });

  test('side navigation uses the standard labels and marks the current page', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    for (const label of ['Dashboard', 'Learn', 'Practice', 'Review', 'Progress']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }
    await nav.getByRole('link', { name: 'Learn', exact: true }).click();
    await expect(page).toHaveURL(/\/learn\/$/);
    await expect(nav.getByRole('link', { name: 'Learn', exact: true })).toHaveAttribute('aria-current', 'page');
  });

  test('left menu expands a domain, opens a lesson and searches the course', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const domain = nav.getByRole('button', { name: /Respond to security incidents/ });
    await expect(domain).toHaveAttribute('aria-expanded', 'false');
    await expect(domain).toContainText('0%');
    await domain.click();
    await expect(domain).toHaveAttribute('aria-expanded', 'true');
    const lesson = nav.locator('#side-d2 a').nth(1);
    await lesson.click();
    await expect(page).toHaveURL(/\/learn\/[^/]+\/(#.*)?$/);
    await expect(nav.locator('#side-d2 a[aria-current="page"]')).toHaveCount(1);
    await expect(nav.getByRole('link', { name: 'Learn', exact: true })).not.toHaveAttribute('aria-current', 'page');

    await page.locator('h1').click();
    await page.keyboard.press('/');
    const box = nav.getByRole('searchbox', { name: 'Search the course' });
    await expect(box).toBeFocused();
    await box.fill('automation rule');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/search\/\?q=automation/);
    await expect(page.locator('#q')).toHaveValue('automation rule');
    await expect(page.locator('#results-title')).toContainText(/\d+ results?/);

    await nav.getByRole('link', { name: 'Settings & Accessibility' }).click();
    await expect(page).toHaveURL(/\/progress\/#settings-title$/);
  });

  test('skip link is the first focusable element and targets main', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveAttribute('href', '#main');
    await expect(page.locator('#main')).toHaveCount(1);
  });

  test('an unknown route shows a not-found page, not a crash', async ({ page }) => {
    const res = await page.goto('/learn/not-a-real-lesson/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('body')).toContainText(/not found|404/i);
  });
});

test.describe('lessons', () => {
  test('a lesson opens, tabs work by keyboard, and the dashboard offers to resume', async ({ page }) => {
    await page.goto('/learn/d3-a-kql-hunting/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Hunting with KQL');

    const overview = page.getByRole('tab', { name: 'Overview' });
    await overview.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Topics' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toContainText('Identifying the appropriate table');

    await page.getByRole('tab', { name: 'References' }).click();
    const ref = page.getByRole('tabpanel').getByRole('link').first();
    await expect(ref).toHaveAttribute('href', /^https:\/\/learn\.microsoft\.com\//);

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Continue where you left off' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', /d3-a-kql-hunting/);
  });

  test('a deep link opens the requested tab', async ({ page }) => {
    await page.goto('/learn/d2-b-endpoint-response/#check');
    await expect(page.getByRole('tab', { name: 'Practice questions' })).toHaveAttribute('aria-selected', 'true');
  });

  test('labs are labelled live or simulation', async ({ page }) => {
    await page.goto('/labs/lab-kql-foundations/');
    await expect(page.locator('main')).toContainText(/simulation/i);
    await page.goto('/labs/lab-windows-events-dcr/');
    await expect(page.locator('main')).toContainText(/live/i);
  });
});

test.describe('practice', () => {
  test('a study question gives feedback, and a finished session is kept after reload', async ({ page }) => {
    await page.goto('/practice/');
    await page.getByRole('button', { name: 'Start quiz' }).first().click();

    // Answer the first choice question we meet; other kinds are covered by unit tests.
    const firstInput = page.locator('.options input').first();
    if (await firstInput.count()) {
      await firstInput.check();
      const check = page.getByRole('button', { name: 'Check answer' });
      if (await check.isEnabled()) {
        await check.click();
        await expect(page.locator('.verdict')).toContainText(/Correct|Incorrect/);
        await expect(page.getByText('Objective:')).toBeVisible();
      }
    }

    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'End session' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Session results');
    await expect(page.locator('main')).toContainText('not a prediction of a Microsoft exam score');

    await page.reload();
    const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), STATE_KEY);
    expect(Array.isArray(stored.attempts) ? stored.attempts.length : 0).toBeGreaterThan(0);

    await page.goto('/review/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Review');
  });

  test('the mock exam is timed and disclaims equivalence with the live exam', async ({ page }) => {
    await page.goto('/practice/');
    await expect(page.locator('main')).toContainText(/does not (reproduce|represent)|not .*Microsoft('s)? (live )?exam/i);
    await page.getByRole('button', { name: 'Start mock exam' }).click();
    await expect(page.getByRole('timer')).toBeVisible();
  });
});

test.describe('KQL lab', () => {
  test('the simulator is labelled and runs a query', async ({ page }) => {
    await page.goto('/kql/');
    await expect(page.locator('main')).toContainText('Simulator, not Microsoft Sentinel or Defender XDR');
    const editor = page.getByRole('textbox', { name: /KQL query editor/ });
    await editor.fill('SigninLogs\n| where ResultType != "0"\n| summarize Failures = count() by IPAddress\n| sort by Failures desc');
    await page.getByRole('button', { name: 'Run query' }).click();
    const result = page.getByRole('region', { name: 'Query result' });
    await expect(result).toContainText('Failures');
    await expect(result).toContainText('203.0.113.45');
  });

  test('a bad query shows an error message, not a crash', async ({ page }) => {
    await page.goto('/kql/');
    await page.getByRole('textbox', { name: /KQL query editor/ }).fill('NoSuchTable | take 1');
    await page.getByRole('button', { name: 'Run query' }).click();
    await expect(page.locator('main')).toContainText(/NoSuchTable|unknown table|not found/i);
  });
});

test.describe('search and persistence', () => {
  test('search finds lesson content', async ({ page }) => {
    await page.goto('/search/');
    await page.locator('#q').fill('blast radius');
    await expect(page.locator('main').getByRole('link').filter({ hasText: /graph|Threat analytics/i }).first()).toBeVisible();
  });

  test('theme choice and learner state survive a reload', async ({ page }) => {
    await page.goto('/learn/d1-c-windows-events/');
    await page.goto('/');
    await page.getByRole('button', { name: /^Theme:/ }).click();
    const theme = await page.evaluate(() => document.documentElement.dataset.theme ?? '');
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.theme ?? '')).toBe(theme);
    await expect(page.getByRole('link', { name: 'Resume' })).toBeVisible();
  });
});

test.describe('responsive layout', () => {
  for (const width of [360, 768, 1024, 1440]) {
    test(`no horizontal page scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/', '/learn/d3-a-kql-hunting/#topics', '/practice/', '/kql/']) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(1);
      }
    });
  }

  test('mobile shows the bottom navigation with the four primary destinations', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav).toBeVisible();
    for (const label of ['Dashboard', 'Learn', 'Practice', 'Review']) {
      await expect(nav.getByRole('link', { name: label })).toBeVisible();
    }
  });
});
