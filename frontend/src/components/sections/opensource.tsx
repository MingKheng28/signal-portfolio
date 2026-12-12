'use client';

import { GitPullRequest, GitMerge, FileCode2, MessageSquare, ExternalLink, Package } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Contribution } from '@/content';

const KIND_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    tone: 'success' | 'data' | 'signal' | 'warning' | 'pulse';
  }
> = {
  PULL_REQUEST: { icon: GitPullRequest, tone: 'success' },
  MAINTAINER: { icon: Package, tone: 'signal' },
  DOCUMENTATION: { icon: FileCode2, tone: 'data' },
  REVIEW: { icon: MessageSquare, tone: 'warning' },
  ISSUE: { icon: GitMerge, tone: 'pulse' },
  TRANSLATION: { icon: FileCode2, tone: 'data' },
};

export function OpenSource({ contributions }: { contributions: Contribution[] }) {
  const { t } = useLocale();

  return (
    <Section
      id="opensource"
      kicker="Public work"
      title={t('section.opensource')}
      tone="verify"
      intro="Repositories published for reuse, plus the upstream contributions currently in flight. Honest counts — no inflated numbers."
    >
      <div className="grid gap-3.5 lg:grid-cols-2">
        {contributions.map((contribution, i) => {
          const meta = KIND_META[contribution.kind] ?? KIND_META.PULL_REQUEST!;
          const Icon = meta.icon;
          return (
            <Reveal key={contribution.id} delay={i * 0.05}>
              <article className="panel group flex h-full gap-4 rounded-[11px] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--line-strong)]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] border border-[var(--line)] bg-[var(--surface-2)] text-[var(--color-verify-400)]">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={meta.tone}>{contribution.kind.replace('_', ' ')}</Badge>
                    <span className="font-mono text-[11px] text-[var(--text-faint)]">
                      {contribution.state}
                    </span>
                    {contribution.language ? <span className="chip">{contribution.language}</span> : null}
                  </div>
                  <h3 className="mt-2 font-display text-[15px] leading-snug font-semibold">
                    {contribution.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-dim)]">
                    {contribution.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <a
                      href={contribution.repoUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--accent)] transition-opacity hover:opacity-80"
                    >
                      {contribution.repo}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="font-mono text-[11px] text-[var(--text-faint)]">
                      {formatDate(contribution.mergedAt)}
                    </span>
                    {contribution.additions > 0 ? (
                      <span className="font-mono text-[11px]">
                        <span className="text-[var(--color-verify-400)]">+{contribution.additions}</span>{' '}
                        <span className="text-[var(--color-alert-400)]">−{contribution.deletions}</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.1}>
        <div className="panel mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[11px] p-5">
          <div>
            <h3 className="font-display text-[15px] font-semibold">Next upstream targets</h3>
            <p className="mt-1.5 text-[13px] text-[var(--text-dim)]">
              Prisma docs, socket.io examples and a Vietnamese developer community project — three merged PRs
              targeted for 2027 Q2.
            </p>
          </div>
          <div className="flex gap-2">
            {['prisma/prisma', 'socketio/socket.io', 'goodfirstissue'].map((repo) => (
              <span key={repo} className="chip">
                {repo}
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
