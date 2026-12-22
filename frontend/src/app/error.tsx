'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLocale();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[80dvh] place-items-center px-4 pt-[100px] pb-16">
      <div className="panel max-w-lg rounded-[var(--radius-leaf)] p-7 text-center">
        <h1 className="font-display text-2xl">{t('error.title')}</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--text-dim)]">{t('error.body')}</p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[12px] text-[var(--text-faint)]">{error.digest}</p>
        ) : null}
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            {t('common.retry')}
          </Button>
          <Button asChild variant="outline">
            <Link href="/">{t('nav.home')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
