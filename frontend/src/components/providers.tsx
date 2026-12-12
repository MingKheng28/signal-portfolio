'use client';

import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { LocaleProvider } from '@/lib/i18n';
import { MotionConfig } from 'framer-motion';
import { ClerkRoot } from '@/components/auth/clerk-session';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkRoot>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        themes={['dark', 'light']}
        storageKey="signal-theme"
      >
        <LocaleProvider>
          <MotionConfig reducedMotion="user">
            {children}
            <Toaster
              position="bottom-right"
              theme="dark"
              closeButton
              toastOptions={{
                style: {
                  background: 'var(--surface)',
                  border: '1px solid var(--line-strong)',
                  color: 'var(--text)',
                  fontFamily: 'var(--font-sans)',
                },
              }}
            />
          </MotionConfig>
        </LocaleProvider>
      </ThemeProvider>
    </ClerkRoot>
  );
}
