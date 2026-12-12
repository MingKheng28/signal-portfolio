import type { GithubRepoRaw, GithubUserRaw } from './github.service.js';

export interface LanguageStat {
  name: string;
  repos: number;
  bytes: number;
  share: number;
  color: string;
}

export interface Specialization {
  name: string;
  score: number;
  evidence: string[];
}

export interface RepoQuality {
  name: string;
  score: number;
  signals: { label: string; pass: boolean; weight: number }[];
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3B82F6',
  JavaScript: '#EAB308',
  Java: '#F59E0B',
  'C#': '#A855F7',
  HTML: '#F97316',
  CSS: '#22D3EE',
  Shell: '#22C55E',
  Python: '#38BDF8',
  Go: '#06B6D4',
  Rust: '#EF4444',
  Markdown: '#94A3B8',
  Kotlin: '#EC4899',
  PHP: '#8B5CF6',
};

const SPECIALIZATION_RULES: { name: string; patterns: RegExp[]; weight: number }[] = [
  {
    name: 'Backend & APIs',
    patterns: [/backend|api|server|express|spring|rest|graphql|crm|commerce/i],
    weight: 1.0,
  },
  {
    name: 'Identity & Security',
    patterns: [/sso|auth|oauth|jwt|identity|security|vpn|access|iam/i],
    weight: 0.95,
  },
  {
    name: 'Real-time systems',
    patterns: [/realtime|real-time|socket|chat|stream|live|presence/i],
    weight: 0.9,
  },
  { name: 'Data & PostgreSQL', patterns: [/postgres|sql|database|prisma|data|warehouse|etl/i], weight: 0.85 },
  {
    name: 'Frontend delivery',
    patterns: [/landing|frontend|ui|react|next|css|web|portfolio|dashboard/i],
    weight: 0.8,
  },
  {
    name: 'DevOps & Platform',
    patterns: [/docker|k8s|kubernetes|ci|deploy|infra|terraform|nginx/i],
    weight: 0.75,
  },
  { name: 'Mobile & Desktop', patterns: [/android|ios|flutter|electron|desktop|mobile/i], weight: 0.7 },
];

function repoText(repo: GithubRepoRaw): string {
  return [repo.name, repo.description ?? '', (repo.topics ?? []).join(' '), repo.language ?? ''].join(' ');
}

/** Language distribution weighted by repository bytes, falling back to repo counts. */
export function languageStats(
  repos: GithubRepoRaw[],
  byteMap: Record<string, Record<string, number>> = {},
): LanguageStat[] {
  const bytes = new Map<string, number>();
  const counts = new Map<string, number>();

  for (const repo of repos) {
    const perRepo = byteMap[repo.full_name];
    if (perRepo && Object.keys(perRepo).length > 0) {
      for (const [lang, value] of Object.entries(perRepo)) {
        bytes.set(lang, (bytes.get(lang) ?? 0) + value);
        counts.set(lang, (counts.get(lang) ?? 0) + 1);
      }
    } else if (repo.language) {
      bytes.set(repo.language, (bytes.get(repo.language) ?? 0) + Math.max(repo.size, 1) * 1024);
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  }

  const total = [...bytes.values()].reduce((a, b) => a + b, 0) || 1;
  return [...bytes.entries()]
    .map(([name, value]) => ({
      name,
      repos: counts.get(name) ?? 0,
      bytes: value,
      share: Math.round((value / total) * 1000) / 10,
      color: LANGUAGE_COLORS[name] ?? '#94A3B8',
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

/** Infers engineering specializations from repo names, descriptions, topics and languages. */
export function specializations(repos: GithubRepoRaw[]): Specialization[] {
  return SPECIALIZATION_RULES.map((rule) => {
    const matches = repos.filter((repo) => rule.patterns.some((p) => p.test(repoText(repo))));
    if (matches.length === 0) return { name: rule.name, score: 0, evidence: [] };
    const depth = Math.min(matches.length / 3, 1);
    const recency =
      matches.filter((r) => r.pushed_at && Date.now() - Date.parse(r.pushed_at) < 1000 * 60 * 60 * 24 * 240)
        .length / matches.length;
    const score = Math.round((depth * 0.6 + recency * 0.4) * rule.weight * 100);
    return { name: rule.name, score: Math.min(score, 99), evidence: matches.slice(0, 4).map((m) => m.name) };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Transparent repository hygiene score. Every signal is visible to the visitor,
 * so the number is an explained heuristic rather than an opaque rating.
 */
export function repoQuality(
  repo: GithubRepoRaw,
  extras: { hasReadme?: boolean; hasCi?: boolean; hasTests?: boolean } = {},
): RepoQuality {
  const signals = [
    {
      label: 'Has a description',
      pass: Boolean(repo.description && repo.description.length > 12),
      weight: 22,
    },
    { label: 'Declares topics', pass: (repo.topics ?? []).length > 0, weight: 14 },
    {
      label: 'Pushed in last 180 days',
      pass: Boolean(repo.pushed_at && Date.now() - Date.parse(repo.pushed_at) < 1000 * 60 * 60 * 24 * 180),
      weight: 18,
    },
    {
      label: 'Has a license',
      pass: Boolean(repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION'),
      weight: 12,
    },
    { label: 'Not archived', pass: !repo.archived, weight: 8 },
    { label: 'Substantial codebase (>50KB)', pass: repo.size > 50, weight: 10 },
    { label: 'README present', pass: extras.hasReadme ?? repo.size > 0, weight: 8 },
    { label: 'CI workflow', pass: extras.hasCi ?? false, weight: 4 },
    { label: 'Tests present', pass: extras.hasTests ?? false, weight: 4 },
  ];
  const score = signals.reduce((sum, s) => sum + (s.pass ? s.weight : 0), 0);
  return { name: repo.name, score, signals };
}

export interface ActivityDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** Builds a 26-week contribution-style grid from public events (no auth scope needed). */
export function activityGrid(events: { type: string; created_at: string }[], weeks = 26): ActivityDay[] {
  const counts = new Map<string, number>();
  for (const event of events) {
    const day = event.created_at.slice(0, 10);
    const weight = event.type === 'PushEvent' ? 2 : 1;
    counts.set(day, (counts.get(day) ?? 0) + weight);
  }
  const days: ActivityDay[] = [];
  const today = new Date();
  for (let i = weeks * 7 - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const count = counts.get(key) ?? 0;
    const level: ActivityDay['level'] =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
    days.push({ date: key, count, level });
  }
  return days;
}

export function cadenceStats(events: { created_at: string }[]) {
  if (events.length === 0)
    return { currentStreak: 0, longestStreak: 0, activeDays: 0, lastActive: null as string | null };
  const days = [...new Set(events.map((e) => e.created_at.slice(0, 10)))].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i += 1) {
    const prev = Date.parse(days[i - 1]!);
    const curr = Date.parse(days[i]!);
    run = curr - prev === 86_400_000 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  const last = days[days.length - 1]!;
  const daysSinceLast = Math.floor((Date.now() - Date.parse(last)) / 86_400_000);
  return {
    currentStreak: daysSinceLast <= 1 ? run : 0,
    longestStreak: longest,
    activeDays: days.length,
    lastActive: last,
  };
}

export function profileScore(user: GithubUserRaw, repos: GithubRepoRaw[], quality: RepoQuality[]) {
  const documented = repos.filter((r) => (r.description ?? '').length > 12).length;
  const avgQuality = quality.length ? quality.reduce((a, b) => a + b.score, 0) / quality.length : 0;
  const active = repos.filter(
    (r) => r.pushed_at && Date.now() - Date.parse(r.pushed_at) < 1000 * 60 * 60 * 24 * 180,
  ).length;
  const consistency = Math.min(repos.length / 10, 1) * 100;
  const documentation = repos.length ? (documented / repos.length) * 100 : 0;
  const recency = repos.length ? (active / repos.length) * 100 : 0;
  const overall = Math.round(avgQuality * 0.4 + documentation * 0.25 + recency * 0.2 + consistency * 0.15);
  return {
    overall,
    breakdown: [
      { label: 'Repository hygiene', value: Math.round(avgQuality) },
      { label: 'Documentation', value: Math.round(documentation) },
      { label: 'Recent activity', value: Math.round(recency) },
      { label: 'Portfolio breadth', value: Math.round(consistency) },
    ],
    followers: user.followers,
    publicRepos: user.public_repos,
    accountAgeDays: Math.floor((Date.now() - Date.parse(user.created_at)) / 86_400_000),
  };
}
