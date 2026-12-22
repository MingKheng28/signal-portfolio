'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { Wordmark } from '@/components/ui/botanical';
import { useLocale } from '@/lib/i18n';
import { curtain, type Leaf } from '@/lib/garden/layout';
import { tend } from '@/lib/garden/sway';
import { PLANTS } from '@/lib/plants';

/** How long the curtain of leaves stays shut once it is lit. */
const HOLD_MS = 500;
/** On a slow connection, stop waiting for the leaves and show the page. */
const PATIENCE_MS = 2500;
/** The slowest leaf has left the screen by now. */
const PART_MS = 1400;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Brings the homepage garden to life: the leaves that part on arrival, and plants that answer to touch. */
export function Garden({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const page = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});
  const [leaves, setLeaves] = useState<Leaf[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return tend(page.current!);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro === 'on') setLeaves(curtain());
    // Left behind if the visitor navigated away while the leaves were moving.
    else delete document.documentElement.dataset.intro;
  }, []);

  useEffect(() => {
    if (!leaves.length) return;
    const root = document.documentElement;
    let cancelled = false;
    const skipped = new Promise<void>((resolve) => (skip.current = resolve));
    const events = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
    const onSkip = () => skip.current();
    for (const name of events) window.addEventListener(name, onSkip, { passive: true });
    const unlisten = () => {
      for (const name of events) window.removeEventListener(name, onSkip);
    };

    const play = async () => {
      const images = [...cover.current!.querySelectorAll('img')];
      const arrived = Promise.all(images.map((image) => image.decode().catch(() => {})));
      await Promise.race([arrived, wait(PATIENCE_MS), skipped]);
      if (cancelled) return;
      root.dataset.intro = 'lit';
      await Promise.race([wait(HOLD_MS), skipped]);
      if (cancelled) return;
      unlisten();
      root.dataset.intro = 'parting';
      await wait(PART_MS);
      if (cancelled) return;
      delete root.dataset.intro;
      setLeaves([]);
    };
    void play();

    return () => {
      cancelled = true;
      unlisten();
    };
  }, [leaves]);

  return (
    <div ref={page} className="descent">
      <div ref={cover} className="intro no-print" aria-hidden="true">
        {leaves.map((leaf, i) => {
          const { width, height } = PLANTS[leaf.plant];
          const out = leaf.x < 50 ? -1 : 1;
          const far = Math.abs(leaf.x - 50) / 50;
          return (
            <span
              key={i}
              className="intro-leaf"
              style={
                {
                  left: `${leaf.x}%`,
                  top: `${leaf.y}%`,
                  width: `${leaf.size}vmax`,
                  '--turn': `${leaf.turn}deg`,
                  '--flip': leaf.flip ? -1 : 1,
                  '--out': `${out * (62 + far * 34)}vw`,
                  '--swing': `${out * 46}deg`,
                  // The middle opens first.
                  '--wait': `${Math.round(far * 200 + (i % 4) * 30)}ms`,
                } as CSSProperties
              }
            >
              <Image
                src={`/garden/plants/${leaf.plant}.webp`}
                alt=""
                width={width}
                height={height}
                sizes="38vmax"
                loading="eager"
                style={{ filter: `brightness(${(0.6 + (i / leaves.length) * 0.5).toFixed(2)})` }}
              />
            </span>
          );
        })}
      </div>
      <div className="intro-welcome no-print">
        <Wordmark className="h-8 [--wordmark-leaf:#9fd0a6]" />
        <p className="font-display text-[clamp(2.1rem,5.4vw,4.2rem)] leading-none font-semibold">
          Welcome to my portfolio
        </p>
        <button type="button" onClick={() => skip.current()} className="intro-skip">
          {t('intro.skip')}
        </button>
      </div>
      {children}
    </div>
  );
}
