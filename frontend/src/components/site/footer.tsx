'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Github, Linkedin, Mail, Twitter, Calendar, Check } from 'lucide-react';
import { Wordmark } from '@/components/ui/botanical';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocale } from '@/lib/i18n';
import { API_BASE_URL, API_ENABLED } from '@/lib/data';
import type { Profile, Social } from '@/content';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  twitter: Twitter,
  calendar: Calendar,
};

export function SiteFooter({ profile, socials }: { profile: Profile; socials: Social[] }) {
  const { t } = useLocale();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes('@')) return setState('error');
    setState('loading');
    try {
      const res = await fetch(`${API_BASE_URL}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer' }),
      });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  const visible = socials.filter((s) => s.url);

  return (
    <footer className="deep-field no-print relative z-[1] overflow-hidden bg-[var(--bg)]">
      <div className="relative mx-auto max-w-[1120px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Wordmark className="h-7" />
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-[var(--text-dim)]">
              {profile.fullName}, {profile.role}. {profile.location}.
            </p>
            <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-[var(--text-faint)]">
              {t('footer.built')}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {visible.map((social) => {
                const Icon = ICONS[social.icon] ?? ArrowUpRight;
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer noopener"
                    className="grid h-9 w-9 place-items-center rounded-[var(--radius-leaf)] border border-[var(--line-strong)] text-[var(--text-dim)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    aria-label={social.label}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label={t('footer.nav')}>
            <h2 className="mono-label">{t('footer.nav')}</h2>
            <ul className="mt-4 space-y-3.5">
              {[
                { href: '/#about', label: t('nav.about') },
                { href: '/work', label: t('nav.work') },
                { href: '/blog', label: t('nav.blog') },
                { href: '/resume', label: t('nav.resume') },
                { href: '/roadmap', label: t('nav.roadmap') },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline hit-target text-[13.5px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('footer.elsewhere')}>
            <h2 className="mono-label">{t('footer.elsewhere')}</h2>
            <ul className="mt-4 space-y-3.5">
              {[
                { href: '/api/resume/json', label: 'JSON Resume' },
                { href: '/api/resume/txt', label: 'ATS .txt' },
                { href: '/feed.xml', label: 'RSS' },
                { href: '/sitemap.xml', label: 'Sitemap' },
                { href: `https://github.com/${profile.githubHandle}`, label: t('footer.source') },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer noopener"
                    className="link-underline hit-target text-[13.5px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mono-label">{t('footer.colophon')}</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-[var(--text-dim)]">{t('footer.blurb')}</p>
            {API_ENABLED ? (
              <form onSubmit={subscribe} className="mt-5">
                <label htmlFor="footer-email" className="mono-label mb-2 block">
                  {t('footer.newsletter')}
                </label>
                <div className="flex gap-2">
                  <Input
                    id="footer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setState('idle');
                    }}
                    placeholder="you@company.com"
                    className="h-10 py-0"
                    disabled={state === 'done'}
                  />
                  <Button
                    type="submit"
                    size="md"
                    disabled={state === 'loading' || state === 'done'}
                    className="shrink-0"
                    aria-label={t('footer.subscribe')}
                  >
                    {state === 'done' ? (
                      <Check className="h-4 w-4" />
                    ) : state === 'loading' ? (
                      '…'
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="mt-2 text-[12px] text-[var(--text-faint)]" role="status">
                  {state === 'done'
                    ? t('footer.subscribed')
                    : state === 'error'
                      ? t('footer.subscribeError')
                      : t('footer.noSpam')}
                </p>
              </form>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-[var(--text-faint)]">
            © {new Date().getFullYear()} {profile.fullName}. {t('footer.rights')}
          </p>
          <p className="text-[12px] text-[var(--text-faint)]">MIT, v1.0.0</p>
        </div>
      </div>
    </footer>
  );
}
