'use client';

import { ThemeProvider, useTheme } from 'next-themes';
import { Toaster } from 'sonner';
import { LocaleProvider } from '@/lib/i18n';
import { MotionConfig } from 'framer-motion';
import { ClerkRoot } from '@/components/auth/clerk-session';

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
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
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkRoot>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        themes={['light', 'dark']}
        storageKey="signal-theme"
      >
        <LocaleProvider>
          <MotionConfig reducedMotion="user">
            {children}
            <ThemedToaster />
          </MotionConfig>
        </LocaleProvider>
      </ThemeProvider>
    </ClerkRoot>
  );
}
