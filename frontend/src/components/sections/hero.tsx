'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Download, Mail, MapPin, Radar, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroScene } from '@/components/three/hero-scene';
import { useLocale } from '@/lib/i18n';
import { localized, type Profile, type Stat } from '@/content';

export function Hero({ profile, stats }: { profile: Profile; stats: Stat[] }) {
  const { t, locale } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section id="hero" ref={ref} className="grain relative overflow-hidden pt-[104px] pb-14 sm:pt-[120px]">
      <div className="aurora" />
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_72%)] opacity-70" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12">
          <motion.div style={{ y: textY, opacity }} className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-verify-500)] bg-[color-mix(in_srgb,var(--color-verify-500)_12%,transparent)] px-3 py-1.5"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-verify-400)] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--color-verify-400)]" />
              </span>
              <span className="font-mono text-[10.5px] tracking-[0.14em] text-[var(--color-verify-400)] uppercase">
                {localized(profile as never, 'availability', locale)}
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12, duration: 0.6 }}
              className="mt-6 flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-[var(--text-faint)] uppercase"
            >
              <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
              {profile.handle} · {profile.location}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-display text-[clamp(2.9rem,7.4vw,5.4rem)] leading-[0.94] font-bold tracking-[-0.045em]"
            >
              {profile.fullName}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-gradient mt-3 font-display text-[clamp(1.15rem,2.5vw,1.85rem)] leading-tight font-medium tracking-[-0.02em]"
            >
              {localized(profile as never, 'headline', locale)}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.7 }}
              className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-[var(--text-muted)]"
            >
              {localized(profile as never, 'tagline', locale)}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.7 }}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              <Button asChild size="lg" data-track="hero-resume">
                <a href={profile.resumeUrl} download>
                  <Download className="h-4 w-4" />
                  {t('cta.resume')}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" data-track="hero-contact">
                <a href="#contact">
                  <Mail className="h-4 w-4" />
                  {t('cta.contact')}
                </a>
              </Button>
              <Button asChild size="lg" variant="ghost" data-track="hero-lab">
                <Link href="/career-lab">
                  <Radar className="h-4 w-4" />
                  {t('cta.lab')}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.8 }}
              className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="bg-[var(--surface)] px-3.5 py-3">
                  <dt className="mono-label truncate">{locale === 'vi' ? stat.labelVi : stat.label}</dt>
                  <dd className="mt-1 font-display text-xl font-bold text-[var(--text)] tabular-nums">
                    {stat.value}
                    <span className="text-[var(--accent)]">{stat.suffix}</span>
                  </dd>
                </div>
              ))}
            </motion.dl>

            <div className="mt-6 flex items-center gap-4 font-mono text-[11px] text-[var(--text-faint)]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                {profile.timezone}
              </span>
              <a
                href="#about"
                className="flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                <ArrowDown className="h-3 w-3 animate-bounce" />
                {t('hero.scroll')}
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="relative h-[380px] overflow-hidden rounded-[14px] border border-[var(--line-strong)] bg-[var(--color-ink-950)] shadow-[0_40px_120px_-50px_var(--glow)] sm:h-[460px] lg:h-[560px]">
              <HeroScene />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.14em] text-[var(--text-faint)] uppercase">
              <span>{t('hero.telemetry')}</span>
              <span className="text-[var(--accent)]">service constellation · live</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
