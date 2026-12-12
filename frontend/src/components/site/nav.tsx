'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useTheme } from 'next-themes';
import { Activity, Download, Languages, Menu, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/controls';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Profile } from '@/content';

const SECTION_LINKS = [
  { id: 'about', key: 'nav.about' },
  { id: 'experience', key: 'nav.experience' },
  { id: 'work', key: 'nav.work' },
  { id: 'blog', key: 'nav.blog' },
  { id: 'resume', key: 'nav.resume' },
  { id: 'roadmap', key: 'nav.roadmap' },
  { id: 'github', key: 'nav.github' },
  { id: 'contact', key: 'nav.contact' },
] as const;

export function SiteNav({ profile }: { profile: Profile }) {
  const { t, locale, setLocale } = useLocale();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('hero');
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const isHome = pathname === '/';

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const ids = ['hero', ...SECTION_LINKS.map((l) => l.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-88px 0px -55% 0px', threshold: [0.05, 0.25, 0.5] },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header
        className={cn(
          'no-print fixed inset-x-0 top-0 z-50 transition-all duration-500',
          scrolled
            ? 'border-b border-[var(--line)] bg-[var(--overlay)] backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-[1400px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="SIGNAL home">
            <span className="relative grid h-8 w-8 place-items-center rounded-[7px] border border-[var(--line-strong)] bg-[var(--surface)]">
              <Activity className="h-4 w-4 text-[var(--accent)]" strokeWidth={2.4} />
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 animate-blip rounded-full bg-[var(--color-verify-400)] shadow-[0_0_8px_var(--color-verify-400)]" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-bold tracking-[0.14em] text-[var(--text)]">
                SIGNAL
              </span>
              <span className="mt-0.5 font-mono text-[9.5px] tracking-[0.18em] text-[var(--text-faint)] uppercase">
                {profile.handle}
              </span>
            </span>
          </Link>

          <nav aria-label="Sections" className="ml-2 hidden items-center gap-0.5 xl:flex">
            {SECTION_LINKS.map((link) => {
              const isActive = isHome && active === link.id;
              return (
                <a
                  key={link.id}
                  href={href(link.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative rounded-[6px] px-2.5 py-2 font-mono text-[11px] tracking-[0.09em] uppercase transition-colors duration-200',
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--text-dim)] hover:text-[var(--text)]',
                  )}
                >
                  {t(link.key)}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-1.5 -bottom-px h-px bg-[var(--accent)] shadow-[0_0_8px_var(--glow)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                </a>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Link
              href="/career-lab"
              className={cn(
                'hidden rounded-[7px] border px-3 py-2 font-mono text-[11px] tracking-[0.09em] uppercase transition-all duration-200 sm:inline-flex',
                pathname === '/career-lab'
                  ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--accent)]'
                  : 'border-[var(--line-strong)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
              )}
            >
              {t('nav.lab')}
            </Link>

            <Tooltip label={t('locale.toggle')}>
              <button
                type="button"
                onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
                className="grid h-9 w-9 place-items-center rounded-[7px] border border-[var(--line)] text-[var(--text-dim)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label={t('locale.toggle')}
              >
                <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase">
                  <Languages className="h-3.5 w-3.5" />
                  {locale}
                </span>
              </button>
            </Tooltip>

            <Tooltip label={t('theme.toggle')}>
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="grid h-9 w-9 place-items-center rounded-[7px] border border-[var(--line)] text-[var(--text-dim)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label={t('theme.toggle')}
              >
                {mounted && theme === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </Tooltip>

            <Button asChild size="sm" className="hidden h-9 md:inline-flex">
              <a href={profile.resumeUrl} download>
                <Download className="h-3.5 w-3.5" />
                {t('cta.resume')}
              </a>
            </Button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-9 w-9 place-items-center rounded-[7px] border border-[var(--line)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] xl:hidden"
              aria-label={open ? t('nav.close') : t('nav.menu')}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <motion.div
          className="h-px origin-left bg-gradient-to-r from-[var(--color-signal-400)] via-[var(--color-data-400)] to-[var(--color-pulse-400)]"
          style={{ scaleX: progress }}
        />
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-40 bg-[var(--scrim)] backdrop-blur-md xl:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.nav
              initial={{ y: -18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="mt-[68px] max-h-[calc(100dvh-68px)] overflow-y-auto border-b border-[var(--line)] bg-[var(--bg-elevated)] px-5 pt-4 pb-7"
              aria-label="Mobile"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {SECTION_LINKS.map((link, i) => (
                  <motion.a
                    key={link.id}
                    href={href(link.id)}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                    className="flex items-center justify-between rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-3 py-3 font-mono text-[12px] tracking-[0.08em] text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t(link.key)}
                    <span className="text-[10px] text-[var(--text-faint)]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </motion.a>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild size="lg" className="w-full">
                  <a href={profile.resumeUrl} download onClick={() => setOpen(false)}>
                    <Download className="h-4 w-4" />
                    {t('cta.resume')}
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link href="/career-lab" onClick={() => setOpen(false)}>
                    {t('nav.lab')}
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="md" className="w-full">
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    {t('nav.dashboard')}
                  </Link>
                </Button>
              </div>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
