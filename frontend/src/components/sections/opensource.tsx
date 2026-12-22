'use client';

import { ExternalLink } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { useLocale, type DictKey } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Contribution } from '@/content';

const UPSTREAM = ['prisma/prisma', 'socketio/socket.io', 'goodfirstissue'];

export function OpenSource({ contributions }: { contributions: Contribution[] }) {
  const { t, dateLocale } = useLocale();

  return (
    <Section
      id="opensource"
      kicker={t('section.opensourceKicker')}
      title={t('section.opensource')}
      intro={t('opensource.intro')}
    >
      <ul className="border-t border-[var(--line)]">
        {contributions.map((item) => (
          <li key={item.id} className="border-b border-[var(--line)] py-5">
            <Reveal className="grid gap-x-10 gap-y-2 md:grid-cols-[170px_minmax(0,1fr)]">
              <div className="text-[13px] text-[var(--text-dim)]">
                <p className="text-[var(--sage-ink)]">{t(`kind.${item.kind}` as DictKey)}</p>
                <p className="mt-1 font-mono text-[12.5px]">{formatDate(item.mergedAt, dateLocale)}</p>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[17px] leading-snug" lang="en">
                  {item.title}
                </h3>
                <p
                  className="mt-1 max-w-[42rem] text-[14px] leading-relaxed text-[var(--text-muted)]"
                  lang="en"
                >
                  {item.description}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]">
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="link-underline inline-flex min-h-6 items-center gap-1.5 text-[var(--accent)]"
                  >
                    {item.repo}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  {item.language ? <span className="text-[var(--text-dim)]">{item.language}</span> : null}
                  {item.additions > 0 ? (
                    <span className="font-mono text-[12.5px]">
                      <span className="text-[var(--success-ink)]">+{item.additions}</span>{' '}
                      <span className="text-[var(--danger-ink)]">−{item.deletions}</span>
                    </span>
                  ) : null}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="mt-8 rounded-[var(--radius-leaf)] border border-[var(--sage)] px-5 py-5 sm:px-7">
        <h3 className="font-display text-[18px]">{t('opensource.next')}</h3>
        <p className="mt-1 max-w-[42rem] text-[14px] leading-relaxed text-[var(--text-dim)]">
          {t('opensource.nextBody')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {UPSTREAM.map((repo) => (
            <span key={repo} className="chip">
              {repo}
            </span>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
