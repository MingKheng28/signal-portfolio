'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
  once = true,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-70px' }}
      transition={{ duration: 0.62, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
  gap = 0.07,
}: {
  children: React.ReactNode[];
  className?: string;
  gap?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <div className={className}>
      {children.map((child, i) => (
        <motion.div
          key={i}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, delay: i * gap, ease: [0.16, 1, 0.3, 1] }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}

export function Section({
  id,
  kicker,
  title,
  intro,
  children,
  className,
  tone = 'signal',
  aside,
}: {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
  tone?: 'signal' | 'forge' | 'data' | 'pulse' | 'verify' | 'flux';
  aside?: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    signal: 'var(--color-signal-400)',
    forge: 'var(--color-forge-400)',
    data: 'var(--color-data-400)',
    pulse: 'var(--color-pulse-400)',
    verify: 'var(--color-verify-400)',
    flux: 'var(--color-flux-400)',
  };
  const accent = tones[tone] ?? tones.signal;

  return (
    <section id={id} className={cn('relative scroll-mt-[88px] py-20 sm:py-24', className)}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)`, opacity: 0.35 }}
      />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col gap-5 border-b border-[var(--line)] pb-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
                />
                <span className="mono-label" style={{ color: accent }}>
                  {kicker}
                </span>
              </div>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,4.2vw,3.1rem)] leading-[1.05] font-bold tracking-[-0.03em]">
                {title}
              </h2>
              {intro ? (
                <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-[var(--text-dim)]">{intro}</p>
              ) : null}
            </div>
            {aside ? <div className="shrink-0">{aside}</div> : null}
          </div>
        </Reveal>
        <div className="pt-9">{children}</div>
      </div>
    </section>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-[var(--line)] bg-[var(--bg-elevated)] py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[var(--bg-elevated)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[var(--bg-elevated)] to-transparent" />
      <div className="flex w-max animate-marquee gap-8 hover:[animation-play-state:paused]">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-8 font-mono text-[11.5px] tracking-[0.18em] text-[var(--text-faint)] uppercase"
          >
            {item}
            <span className="h-1 w-1 rounded-full bg-[var(--accent)] opacity-60" />
          </span>
        ))}
      </div>
    </div>
  );
}
