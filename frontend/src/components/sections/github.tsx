'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge, Progress, StatTile } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ActivityHeatmap,
  LanguageDonut,
  LanguageSwatch,
  RadarChart,
  ScoreRing,
} from '@/components/ui/charts';
import { useLocale } from '@/lib/i18n';
import { clientApi, type GithubAnalytics } from '@/lib/data';
import { formatDate, relativeTime } from '@/lib/utils';

/** Owner-only GitHub analytics, shown as a dashboard tab. */
export function GithubSection({ analytics, token }: { analytics: GithubAnalytics; token: string | null }) {
  const { t, locale, dateLocale } = useLocale();
  const [data, setData] = useState(analytics);
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    try {
      // Refetches from GitHub and stores a snapshot.
      const next = await clientApi<GithubAnalytics>('/github/sync', { method: 'POST', token });
      setData((prev) => ({ ...prev, ...next }));
      if (next.source === 'live') toast.success(t('github.synced'));
      else toast.message(t('github.unreachable'));
    } catch {
      toast.error(t('github.refreshFailed'));
    } finally {
      setRefreshing(false);
    }
  }

  const languages = (data.languages ?? []).map((l) => ({ name: l.name, value: Math.round(l.share) }));
  const specializations = (data.specializations ?? [])
    .slice(0, 6)
    .map((s) => ({ name: s.name, value: s.score }));
  const repos = data.repos ?? [];
  const quality = data.quality ?? [];
  const score =
    data.score?.overall ??
    Math.round(specializations.reduce((a, b) => a + b.value, 0) / Math.max(specializations.length, 1));
  const breakdown = data.score?.breakdown ?? [
    { label: t('github.documentation'), value: 75 },
    { label: t('github.recent'), value: 67 },
    { label: t('github.breadth'), value: 100 },
  ];
  const years = Math.floor((Date.now() - new Date(data.accountCreatedAt).getTime()) / (365.25 * 86_400_000));

  return (
    <Section
      id="github"
      bare
      kicker={t('section.githubKicker')}
      title={t('section.github')}
      intro={t('github.intro')}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={data.source === 'live' ? 'success' : 'warning'}>
            {data.source === 'live' ? t('github.live') : t('github.seed')}
          </Badge>
          <Button size="sm" variant="outline" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {t('github.refresh')}
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label={t('github.repos')}
          value={data.publicRepos ?? repos.length}
          hint={`github.com/${data.username}`}
        />
        <StatTile label={t('github.stars')} value={data.totalStars ?? 0} hint={t('github.acrossRepos')} />
        <StatTile
          label={t('github.followers')}
          value={data.followers ?? 0}
          hint={t('github.following', { n: data.following ?? 0 })}
        />
        <StatTile
          label={t('github.age')}
          value={t('github.ageValue', { n: years })}
          hint={t('github.since', { date: formatDate(data.accountCreatedAt, dateLocale) })}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Reveal>
          <div className="panel h-full rounded-[var(--radius-leaf)] p-5">
            <h2 className="font-display text-[17px]">{t('github.languages')}</h2>
            <div className="mt-4">
              <LanguageDonut
                data={languages}
                label={t('github.chartLanguages')}
                otherLabel={t('github.other')}
                centerLabel={t('github.langUnit')}
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="panel h-full rounded-[var(--radius-leaf)] p-5">
            <h2 className="font-display text-[17px]">{t('github.specializations')}</h2>
            <RadarChart data={specializations} label={t('github.chartSkills')} />
            <ul className="mt-3 space-y-2">
              {(data.specializations ?? []).map((spec) => (
                <li key={spec.name} className="text-[13px] leading-snug text-[var(--text-dim)]">
                  <span className="font-mono text-[var(--accent)]">{spec.score}</span>{' '}
                  <span className="text-[var(--text-muted)]">{spec.name}</span>
                  <span className="block text-[12.5px]">{spec.evidence.slice(0, 2).join(', ')}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="panel h-full rounded-[var(--radius-leaf)] p-5">
            <h2 className="font-display text-[17px]">{t('github.score')}</h2>
            <div className="mt-3 grid place-items-center">
              <ScoreRing score={score} label="/ 100" size={148} />
            </div>
            <ul className="mt-5 space-y-2.5">
              {breakdown.map((item) => (
                <li key={item.label}>
                  <div className="flex items-baseline justify-between text-[13px] text-[var(--text-dim)]">
                    {item.label}
                    <span className="font-mono text-[12.5px] tabular-nums">{item.value}</span>
                  </div>
                  <Progress value={item.value} label={item.label} className="mt-1" />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
              {t('github.heuristic')}
            </p>
          </div>
        </Reveal>
      </div>

      {data.activity && data.activity.length > 0 ? (
        <Reveal>
          <div className="panel mt-4 rounded-[var(--radius-leaf)] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-[17px]">{t('github.activity')}</h2>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--text-dim)]">
                <span>{t('github.streak', { n: data.cadence?.longestStreak ?? 0 })}</span>
                <span>{t('github.activeDays', { n: data.cadence?.activeDays ?? 0 })}</span>
                {data.cadence?.lastActive ? (
                  /* Relative to now, so cached HTML can disagree with the first client render. */
                  <span suppressHydrationWarning>
                    {t('github.lastActive', { when: relativeTime(data.cadence.lastActive, locale) })}
                  </span>
                ) : null}
              </p>
            </div>
            <div className="mt-4">
              <ActivityHeatmap days={data.activity} less={t('github.less')} more={t('github.more')} />
            </div>
            {data.source !== 'live' ? (
              <p className="mt-3 text-[12.5px] text-[var(--text-dim)]">{t('github.needsApi')}</p>
            ) : null}
          </div>
        </Reveal>
      ) : null}

      <Reveal>
        <div className="panel mt-4 overflow-hidden rounded-[var(--radius-leaf)]">
          <div className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
            <h2 className="font-display text-[17px]">
              {t('github.repos')} ({repos.length})
            </h2>
            <a
              href={data.profileUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="link-underline inline-flex min-h-6 items-center gap-1.5 text-[13px] text-[var(--accent)]"
            >
              {data.username}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
          <table className="w-full border-collapse text-left">
            <thead className="bg-[var(--surface-2)] text-[12.5px] text-[var(--text-dim)]">
              <tr>
                <th className="px-5 py-2.5 font-medium">{t('github.repository')}</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">{t('github.language')}</th>
                <th className="px-3 py-2.5 font-medium">{t('github.hygiene')}</th>
                <th className="hidden px-3 py-2.5 font-medium md:table-cell">{t('github.pushed')}</th>
                <th className="hidden px-3 py-2.5 text-right font-medium sm:table-cell">
                  {t('github.stars')}
                </th>
                <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">
                  {t('github.forks')}
                </th>
              </tr>
            </thead>
            <tbody>
              {repos.map((repo) => {
                const q = quality.find((item) => item.name === repo.name);
                return (
                  <tr
                    key={repo.name}
                    className="border-t border-[var(--line)] transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <td className="px-5 py-3">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[14px] font-medium break-words text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                      >
                        {repo.name}
                      </a>
                      <p className="mt-0.5 line-clamp-2 max-w-md text-[12.5px] text-[var(--text-dim)]">
                        {repo.description || t('github.noDescription')}
                      </p>
                    </td>
                    <td className="hidden px-3 py-3 text-[13px] text-[var(--text-muted)] sm:table-cell">
                      {repo.language ? (
                        <span className="flex items-center gap-1.5">
                          <LanguageSwatch name={repo.language} />
                          {repo.language}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {q ? (
                        <>
                          <div className="flex items-center gap-2">
                            <Progress
                              value={q.score}
                              label={`${repo.name}: ${t('github.hygiene')}`}
                              tone={q.score >= 70 ? 'success' : q.score >= 45 ? 'warning' : 'danger'}
                              className="w-14"
                            />
                            <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
                              {q.score}
                            </span>
                          </div>
                          <span className="mt-1 block text-[12px] whitespace-nowrap text-[var(--text-dim)]">
                            {t('github.signals', {
                              pass: q.signals.filter((s) => s.pass).length,
                              total: q.signals.length,
                            })}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td
                      suppressHydrationWarning
                      className="hidden px-3 py-3 text-[13px] text-[var(--text-dim)] md:table-cell"
                    >
                      {repo.pushedAt ? relativeTime(repo.pushedAt, locale) : '—'}
                    </td>
                    <td className="hidden px-3 py-3 text-right font-mono text-[12.5px] text-[var(--text-dim)] sm:table-cell">
                      {repo.stars}
                    </td>
                    <td className="hidden px-5 py-3 text-right font-mono text-[12.5px] text-[var(--text-dim)] sm:table-cell">
                      {repo.forks}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Reveal>
    </Section>
  );
}
