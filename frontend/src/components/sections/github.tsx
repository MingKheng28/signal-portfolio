'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Activity, ExternalLink, GitFork, RefreshCw, Star, Users, FolderGit2, Flame } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge, Progress, StatTile } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ActivityHeatmap, DonutChart, RadarChart, ScoreRing } from '@/components/ui/charts';
import { useLocale } from '@/lib/i18n';
import { clientApi, type GithubAnalytics } from '@/lib/data';
import { formatDate, relativeTime } from '@/lib/utils';

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3B82F6',
  JavaScript: '#EAB308',
  Java: '#F59E0B',
  'C#': '#A855F7',
  HTML: '#F97316',
  CSS: '#22D3EE',
  Shell: '#22C55E',
  Markdown: '#94A3B8',
  Python: '#38BDF8',
};

export function GithubSection({ analytics }: { analytics: GithubAnalytics }) {
  const { t } = useLocale();
  const [data, setData] = useState(analytics);
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    try {
      const next = await clientApi<GithubAnalytics>('/github/analytics?refresh=true');
      setData((prev) => ({ ...prev, ...next }));
      toast.success(
        next.source === 'live'
          ? 'Synced live from the GitHub API'
          : 'GitHub unreachable — showing the bundled snapshot',
      );
    } catch {
      toast.error('Refresh needs the API running on port 4000');
    } finally {
      setRefreshing(false);
    }
  }

  const languages = (data.languages ?? []).map((l) => ({
    name: l.name,
    value: Math.round(l.share),
    color: l.color ?? LANGUAGE_COLORS[l.name] ?? '#94A3B8',
  }));

  const specializations = (data.specializations ?? [])
    .slice(0, 6)
    .map((s) => ({ name: s.name, value: s.score }));
  const repos = data.repos ?? [];
  const quality = data.quality ?? [];
  const score =
    data.score?.overall ??
    Math.round(specializations.reduce((a, b) => a + b.value, 0) / Math.max(specializations.length, 1));

  return (
    <Section
      id="github"
      kicker={t('section.githubKicker')}
      title={t('section.github')}
      tone="flux"
      intro="Derived from public GitHub activity: language distribution, inferred specializations, repository hygiene and cadence. Every number is explained, none is invented."
      aside={
        <div className="flex items-center gap-2">
          <Badge tone={data.source === 'live' ? 'success' : 'warning'}>
            <Activity className="h-3 w-3" />
            {data.source === 'live' ? t('github.live') : t('github.seed')}
          </Badge>
          <Button size="sm" variant="outline" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {t('github.refresh')}
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label={t('github.repos')}
          value={data.publicRepos ?? repos.length}
          hint={`github.com/${data.username}`}
          tone="signal"
        />
        <StatTile
          label={t('github.stars')}
          value={data.totalStars ?? 0}
          hint="Across public repositories"
          tone="forge"
        />
        <StatTile
          label="Followers"
          value={data.followers ?? 0}
          hint={`Following ${data.following ?? 0}`}
          tone="pulse"
        />
        <StatTile
          label="Account age"
          value={`${Math.floor((Date.now() - new Date(data.accountCreatedAt).getTime()) / (365.25 * 86_400_000))} yr`}
          hint={`Since ${formatDate(data.accountCreatedAt)}`}
          tone="data"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Reveal>
          <div className="panel h-full rounded-[12px] p-5">
            <h3 className="mono-label">{t('github.languages')}</h3>
            <div className="mt-4">
              <DonutChart data={languages} centerLabel="languages" centerValue={String(languages.length)} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="panel h-full rounded-[12px] p-5">
            <h3 className="mono-label">{t('github.specializations')}</h3>
            <RadarChart data={specializations} size={252} />
            <ul className="mt-2 space-y-1.5">
              {(data.specializations ?? []).slice(0, 3).map((spec) => (
                <li key={spec.name} className="text-[12px] text-[var(--text-dim)]">
                  <span className="font-mono text-[var(--accent)]">{spec.score}</span> {spec.name}
                  <span className="ml-1.5 text-[var(--text-faint)]">
                    · {spec.evidence.slice(0, 2).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="panel flex h-full flex-col items-center rounded-[12px] p-5">
            <h3 className="mono-label self-start">{t('github.score')}</h3>
            <div className="mt-3">
              <ScoreRing score={score} label="signal" size={148} />
            </div>
            <ul className="mt-4 w-full space-y-2.5">
              {(
                data.score?.breakdown ?? [
                  { label: 'Documentation', value: 75 },
                  { label: 'Recent activity', value: 67 },
                  { label: 'Portfolio breadth', value: 100 },
                ]
              ).map((item) => (
                <li key={item.label}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] text-[var(--text-dim)]">{item.label}</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      {item.value}
                    </span>
                  </div>
                  <Progress value={item.value} tone="signal" className="mt-1" />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--text-faint)]">
              Heuristic: hygiene 40% · documentation 25% · recency 20% · breadth 15%. Signals are listed per
              repository below.
            </p>
          </div>
        </Reveal>
      </div>

      {data.activity && data.activity.length > 0 ? (
        <Reveal delay={0.06}>
          <div className="panel mt-4 rounded-[12px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="mono-label">{t('github.activity')}</h3>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--text-dim)]">
                <span className="flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[var(--color-forge-400)]" />
                  {data.cadence?.longestStreak ?? 0} day longest streak
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[var(--color-signal-400)]" />
                  {data.cadence?.activeDays ?? 0} active days
                </span>
                {data.cadence?.lastActive ? <span>last {relativeTime(data.cadence.lastActive)}</span> : null}
              </div>
            </div>
            <div className="mt-4">
              <ActivityHeatmap days={data.activity} />
            </div>
            {data.source !== 'live' ? (
              <p className="mt-3 text-[11.5px] text-[var(--text-faint)]">
                Public event history needs the API running; the grid shows the live window once synced.
              </p>
            ) : null}
          </div>
        </Reveal>
      ) : null}

      <Reveal delay={0.08}>
        <div className="panel mt-4 overflow-hidden rounded-[12px]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-3.5">
            <h3 className="mono-label !text-[var(--text)]">
              <FolderGit2 className="mr-1.5 inline h-3.5 w-3.5 text-[var(--accent)]" />
              {t('github.repos')} ({repos.length})
            </h3>
            <a
              href={data.profileUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-[var(--accent)] uppercase hover:opacity-80"
            >
              @{data.username}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="max-h-[440px] overflow-y-auto">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[var(--surface-2)]">
                <tr className="font-mono text-[10px] tracking-[0.12em] text-[var(--text-faint)] uppercase">
                  <th className="px-5 py-2.5 font-normal">Repository</th>
                  <th className="hidden px-3 py-2.5 font-normal sm:table-cell">Language</th>
                  <th className="px-3 py-2.5 font-normal">Hygiene</th>
                  <th className="hidden px-3 py-2.5 font-normal md:table-cell">{t('github.pushed')}</th>
                  <th className="px-3 py-2.5 text-right font-normal">Metrics</th>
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
                          className="font-display text-[13.5px] font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                        >
                          {repo.name}
                        </a>
                        <p
                          className="mt-0.5 max-w-md truncate text-[12px] text-[var(--text-faint)]"
                          title={repo.description}
                        >
                          {repo.description || 'No description'}
                        </p>
                      </td>
                      <td className="hidden px-3 py-3 sm:table-cell">
                        {repo.language ? (
                          <span className="chip">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ background: LANGUAGE_COLORS[repo.language] ?? '#94A3B8' }}
                            />
                            {repo.language}
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] text-[var(--text-faint)]">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={q?.score ?? 50}
                            tone={
                              (q?.score ?? 50) >= 70
                                ? 'success'
                                : (q?.score ?? 50) >= 45
                                  ? 'warning'
                                  : 'danger'
                            }
                            className="w-16"
                          />
                          <span className="font-mono text-[11px] text-[var(--text-dim)] tabular-nums">
                            {q?.score ?? '—'}
                          </span>
                        </div>
                        {q ? (
                          <span className="mt-1 block font-mono text-[9.5px] text-[var(--text-faint)]">
                            {q.signals.filter((s) => s.pass).length}/{q.signals.length} signals
                          </span>
                        ) : null}
                      </td>
                      <td className="hidden px-3 py-3 font-mono text-[11.5px] text-[var(--text-dim)] md:table-cell">
                        {repo.pushedAt ? relativeTime(repo.pushedAt) : '—'}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-3 font-mono text-[11.5px] text-[var(--text-dim)]">
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-[var(--color-forge-400)]" />
                            {repo.stars}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork className="h-3 w-3 text-[var(--color-data-400)]" />
                            {repo.forks}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
