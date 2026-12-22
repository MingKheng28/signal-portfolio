'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Scroll entrance. `data-reveal` lets CSS show the content at once for reduced
 * motion and print, so the server and the client always render the same markup.
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Section({
  id,
  kicker,
  title,
  intro,
  children,
  className,
  aside,
  scenery,
  heading: Heading = 'h2',
  dense = false,
  bare = false,
}: {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
  aside?: React.ReactNode;
  /** Plants and shelves around the content. Homepage only. */
  scenery?: React.ReactNode;
  /** The section that titles a page passes h1. */
  heading?: 'h1' | 'h2';
  dense?: boolean;
  /** Inside another page's layout (the dashboard): no page gutter, compact title. */
  bare?: boolean;
}) {
  const page = Heading === 'h1';
  return (
    <section id={id} className={cn('relative', className)}>
      {scenery}
      <div className={cn('relative z-[1]', !bare && 'mx-auto max-w-[var(--page-width,1120px)] px-4 sm:px-6')}>
        <div
          className={cn(
            bare
              ? 'pt-1'
              : page
                ? 'pt-6 pb-20'
                : scenery
                  ? 'py-10 sm:py-14'
                  : dense
                    ? 'py-16 sm:py-20'
                    : 'py-20 sm:py-28',
          )}
        >
          <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[42rem]">
              <p className="section-kicker">{kicker}</p>
              <Heading
                className={cn(
                  'mt-1.5 font-display leading-[1] font-bold',
                  bare
                    ? 'text-[clamp(1.7rem,3.4vw,2.3rem)]'
                    : page
                      ? 'text-[clamp(2.3rem,5.4vw,3.6rem)]'
                      : 'text-[clamp(2.7rem,6.2vw,4.8rem)]',
                )}
              >
                {title}
              </Heading>
              {intro ? (
                <p className="mt-4 max-w-[38rem] text-[16px] leading-relaxed text-[var(--text-dim)]">
                  {intro}
                </p>
              ) : null}
            </div>
            {aside ? <div className="shrink-0">{aside}</div> : null}
          </Reveal>
          <div className={dense || bare ? 'pt-6' : 'pt-10'}>{children}</div>
        </div>
      </div>
    </section>
  );
}
