'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cookie } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';

export const CONSENT_KEY = 'signal-consent';

export function readConsent(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(CONSENT_KEY) === 'granted';
}

export function ConsentBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const enabled = process.env.NEXT_PUBLIC_ENABLE_CONSENT_BANNER !== 'false';
  const hasIds = Boolean(
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID,
  );

  useEffect(() => {
    if (!enabled || !hasIds) return;
    const stored = window.localStorage.getItem(CONSENT_KEY);
    if (!stored) setVisible(true);
  }, [enabled, hasIds]);

  function decide(granted: boolean) {
    window.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
    window.dispatchEvent(new CustomEvent('signal-consent', { detail: granted }));
    setVisible(false);
  }

  if (!enabled || !hasIds) return null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          role="dialog"
          aria-label={t('consent.title')}
          className="no-print fixed bottom-4 left-1/2 z-[70] w-[min(94vw,620px)] -translate-x-1/2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--overlay)] p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[7px] border border-[var(--line)] bg-[var(--surface)] text-[var(--color-forge-400)]">
              <Cookie className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">{t('consent.text')}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => decide(true)}>
                  {t('consent.accept')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => decide(false)}>
                  {t('consent.decline')}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
