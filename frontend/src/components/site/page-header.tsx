import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { T, type DictKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function BackLink({ href = '/', k = 'nav.home' }: { href?: string; k?: DictKey }) {
  return (
    <Link
      href={href}
      className="no-print link-underline inline-flex min-h-6 items-center gap-1.5 text-[13.5px] text-[var(--text-dim)] transition-colors hover:text-[var(--accent)]"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      <T k={k} />
    </Link>
  );
}

/** Title block of a subpage. Matches the homepage section header, one size up. */
export function PageHeader({
  kicker,
  title,
  intro,
  children,
  className,
}: {
  kicker: DictKey;
  title: DictKey;
  intro?: DictKey;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn('rise-solid flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between', className)}
    >
      <div className="max-w-[42rem]">
        <p className="section-kicker">
          <T k={kicker} />
        </p>
        <h1 className="mt-1.5 font-display text-[clamp(2.3rem,5.4vw,3.6rem)] leading-[1.04] font-bold">
          <T k={title} />
        </h1>
        {intro ? (
          <p className="mt-3 max-w-[38rem] text-[15.5px] leading-relaxed text-[var(--text-dim)]">
            <T k={intro} />
          </p>
        ) : null}
      </div>
      {children}
    </header>
  );
}
