'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useTheme } from 'next-themes';
import { Download, Languages, Menu, Moon, Sun, X } from 'lucide-react';
import { Wordmark } from '@/components/ui/botanical';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/controls';
import { useLocale } from '@/lib/i18n';
import { cn, slugify } from '@/lib/utils';
import type { Profile } from '@/content';

/** Homepage sections, in page order. */
const SECTION_LINKS = [
  { id: 'about', key: 'nav.about' },
  { id: 'experience', key: 'nav.experience' },
  { id: 'work', key: 'nav.work' },
  { id: 'blog', key: 'nav.blog' },
  { id: 'skills', key: 'nav.skills' },
  { id: 'contact', key: 'nav.contact' },
] as const;

/** Homepage sections that sit below the light. The bar goes dark with them. */
const DEEP = new Set(['experience', 'work', 'blog', 'skills', 'contact']);

/** Pages of their own. Roadmap sits in the menu and the footer only. */
const PAGE_LINKS = [
  { href: '/resume', key: 'nav.resume', wide: true },
  { href: '/roadmap', key: 'nav.roadmap', wide: false },
] as const;

const navLink = (active: boolean) =>
  cn(
    'relative rounded-[6px] px-2.5 py-2 text-[13.5px] whitespace-nowrap transition-colors duration-200',
    active ? 'text-[var(--accent)]' : 'text-[var(--text-dim)] hover:text-[var(--text)]',
  );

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
        const current = entries.find((e) => e.isIntersecting);
        if (current) setActive(current.target.id);
      },
      /* A thin line a third of the way down: exactly one section crosses it. */
      { rootMargin: '-33% 0px -66% 0px' },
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
          'no-print pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 text-[var(--text)] sm:px-5',
          isHome && DEEP.has(active) && 'deep-field [--deep-ground:#11291c]',
        )}
      >
        {/* A label tied among the leaves, so the foliage shows on every side. Opaque: plants move behind it. */}
        <div
          className={cn(
            'pointer-events-auto relative mx-auto flex h-[60px] max-w-[1200px] items-center gap-4 overflow-hidden rounded-[22px_22px_22px_6px] border px-3.5 transition-[background-color,border-color,box-shadow] duration-500 sm:px-5',
            scrolled || open || isHome
              ? 'border-[var(--line)] bg-[var(--bg-elevated)] shadow-[var(--shadow-instrument)]'
              : 'border-transparent',
          )}
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label={`${profile.fullName}, ${t('nav.home')}`}
          >
            <span className="flex flex-col gap-1.5 leading-none">
              <Wordmark className="h-[19px] text-[var(--text)]" />
              <span className="text-[12px] text-[var(--text-faint)]">Portfolio</span>
            </span>
          </Link>

          <nav aria-label={t('nav.sections')} className="ml-2 hidden items-center gap-0.5 xl:flex">
            {SECTION_LINKS.map((link) => {
              const isActive = isHome && active === link.id;
              return (
                <a
                  key={link.id}
                  href={href(link.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={navLink(isActive)}
                >
                  {t(link.key)}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-full bg-[var(--accent)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                </a>
              );
            })}
            {PAGE_LINKS.filter((link) => link.wide).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? 'page' : undefined}
                className={navLink(pathname === link.href)}
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Tooltip label={t('locale.toggle')}>
              <button
                type="button"
                onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
                className="grid h-9 place-items-center rounded-[var(--radius-leaf)] border border-[var(--line)] px-2 text-[var(--text-dim)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label={t('locale.toggle')}
              >
                <span className="flex items-center gap-1 text-[10.5px] font-semibold uppercase">
                  <Languages className="h-3.5 w-3.5" />
                  {locale}
                </span>
              </button>
            </Tooltip>

            <Tooltip label={t('theme.toggle')}>
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="grid h-9 w-9 place-items-center rounded-[var(--radius-leaf)] border border-[var(--line)] text-[var(--text-dim)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label={t('theme.toggle')}
              >
                {mounted && theme === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </Tooltip>

            <Button asChild size="sm" className="hidden h-9 md:inline-flex">
              <a href={profile.resumeUrl} download={`${slugify(profile.fullName)}-resume.pdf`}>
                <Download className="h-3.5 w-3.5" />
                {t('cta.resume')}
              </a>
            </Button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-9 w-9 place-items-center rounded-[var(--radius-leaf)] border border-[var(--line)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] xl:hidden"
              aria-label={open ? t('nav.close') : t('nav.menu')}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[var(--accent)]"
            style={{ scaleX: progress }}
          />
        </div>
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
              className="mx-3 mt-[80px] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-[22px_22px_22px_6px] border border-[var(--line)] bg-[var(--bg-elevated)] p-4 sm:mx-5"
              aria-label={t('nav.menu')}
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
                    className="flex items-center justify-between rounded-[var(--radius-leaf)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3 text-[14px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t(link.key)}
                  </motion.a>
                ))}
                {PAGE_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-[var(--radius-leaf)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3 text-[14px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t(link.key)}
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild size="lg" className="w-full">
                  <a
                    href={profile.resumeUrl}
                    download={`${slugify(profile.fullName)}-resume.pdf`}
                    onClick={() => setOpen(false)}
                  >
                    <Download className="h-4 w-4" />
                    {t('cta.resume')}
                  </a>
                </Button>
              </div>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
