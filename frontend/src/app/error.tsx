'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[80dvh] place-items-center px-4 pt-[68px]">
      <div className="panel max-w-lg rounded-[14px] p-7 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[var(--color-alert-500)] bg-[color-mix(in_srgb,var(--color-alert-500)_12%,transparent)] text-[var(--color-alert-400)]">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">Something broke on this route</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-dim)]">
          The rest of the site is unaffected. Retry this view, or head back to the homepage.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[11px] text-[var(--text-faint)]">digest: {error.digest}</p>
        ) : null}
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
