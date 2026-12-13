import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/AppShell';
import { StudyProvider } from '@/components/StudyProvider';
import { course } from '@/content';
import '@/styles/tokens.css';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: `${course.shortTitle} Study`, template: `%s · ${course.shortTitle} Study` },
  description: course.description,
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/**
 * Applies the saved theme before first paint so there is no flash. The value
 * is whitelisted here because it is written to a DOM attribute. This string is
 * a build-time constant; no user or content data is interpolated into it.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem('sc200-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <StudyProvider>
          <AppShell>{children}</AppShell>
        </StudyProvider>
      </body>
    </html>
  );
}
