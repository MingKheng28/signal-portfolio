import { Router } from 'express';
import { asyncHandler, ok } from '../lib/http.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { prisma, databaseHealthyCached } from '../lib/prisma.js';
import { loadSeed } from '../data/seed.js';
import {
  fetchEvents,
  fetchLanguages,
  fetchRepos,
  fetchUser,
  clearGithubCache,
} from '../services/github.service.js';
import {
  activityGrid,
  cadenceStats,
  languageStats,
  profileScore,
  repoQuality,
  specializations,
} from '../services/analysis.service.js';
import { requireAuth } from '../middleware/auth.js';

export const githubRouter = Router();

interface Analytics {
  username: string;
  profileUrl: string;
  avatarUrl: string;
  bio: string;
  location: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  accountCreatedAt: string;
  languages: ReturnType<typeof languageStats>;
  specializations: ReturnType<typeof specializations>;
  quality: ReturnType<typeof repoQuality>[];
  score: ReturnType<typeof profileScore>;
  activity: ReturnType<typeof activityGrid>;
  cadence: ReturnType<typeof cadenceStats>;
  repos: Record<string, unknown>[];
  source: 'live' | 'seed';
  capturedAt: string;
}

function seedAnalytics(): Analytics {
  const seed = loadSeed();
  const g = seed.github as Record<string, any>;
  const repos = (g.repos as Record<string, any>[]).map((r) => ({
    id: 0,
    name: r.name,
    full_name: `${g.username}/${r.name}`,
    description: r.description ?? null,
    html_url: r.url,
    homepage: null,
    language: r.language ?? null,
    topics: r.topics ?? [],
    stargazers_count: r.stars ?? 0,
    forks_count: r.forks ?? 0,
    watchers_count: 0,
    open_issues_count: 0,
    size: r.sizeKb ?? 0,
    fork: false,
    archived: false,
    license: null,
    pushed_at: r.pushedAt ?? null,
    created_at: g.accountCreatedAt,
  }));

  const quality = repos.map((r) => repoQuality(r as never));
  return {
    username: g.username,
    profileUrl: g.profileUrl,
    avatarUrl: g.avatarUrl,
    bio: g.bio ?? '',
    location: g.location ?? '',
    followers: g.followers ?? 0,
    following: g.following ?? 0,
    publicRepos: g.publicRepos ?? repos.length,
    totalStars: repos.reduce((a, r) => a + r.stargazers_count, 0),
    totalForks: repos.reduce((a, r) => a + r.forks_count, 0),
    accountCreatedAt: g.accountCreatedAt,
    languages: languageStats(repos as never),
    specializations: specializations(repos as never),
    quality,
    score: profileScore(
      {
        login: g.username,
        name: g.name,
        bio: g.bio,
        location: g.location,
        avatar_url: g.avatarUrl,
        html_url: g.profileUrl,
        followers: g.followers ?? 0,
        following: g.following ?? 0,
        public_repos: repos.length,
        created_at: g.accountCreatedAt,
      },
      repos as never,
      quality,
    ),
    activity: activityGrid([]),
    cadence: cadenceStats([]),
    repos: g.repos,
    source: 'seed',
    capturedAt: new Date().toISOString(),
  };
}

async function liveAnalytics(): Promise<Analytics> {
  const user = await fetchUser();
  const repos = await fetchRepos();
  const events = await fetchEvents();

  const byteMap: Record<string, Record<string, number>> = {};
  await Promise.all(
    repos.slice(0, 12).map(async (repo) => {
      byteMap[repo.full_name] = await fetchLanguages(repo.full_name);
    }),
  );

  const quality = repos.map((r) => repoQuality(r));
  return {
    username: user.login,
    profileUrl: user.html_url,
    avatarUrl: user.avatar_url,
    bio: user.bio ?? '',
    location: user.location ?? '',
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    totalStars: repos.reduce((a, r) => a + r.stargazers_count, 0),
    totalForks: repos.reduce((a, r) => a + r.forks_count, 0),
    accountCreatedAt: user.created_at,
    languages: languageStats(repos, byteMap),
    specializations: specializations(repos),
    quality,
    score: profileScore(user, repos, quality),
    activity: activityGrid(events),
    cadence: cadenceStats(events),
    repos: repos.map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      sizeKb: r.size,
      pushedAt: r.pushed_at,
      url: r.html_url,
      topics: r.topics ?? [],
    })),
    source: 'live',
    capturedAt: new Date().toISOString(),
  };
}

let analyticsCache: { at: number; value: Analytics } | null = null;

export async function getAnalytics(force = false): Promise<Analytics> {
  const ttl = env.GITHUB_CACHE_TTL_SECONDS * 1000;
  if (!force && analyticsCache && Date.now() - analyticsCache.at < ttl) return analyticsCache.value;
  try {
    const value = await liveAnalytics();
    analyticsCache = { at: Date.now(), value };
    return value;
  } catch (err) {
    logger.warn({ err }, 'GitHub live fetch failed — serving seeded snapshot');
    const value = seedAnalytics();
    analyticsCache = { at: Date.now(), value };
    return value;
  }
}

githubRouter.get(
  '/profile',
  asyncHandler(async (_req, res) => {
    const analytics = await getAnalytics();
    ok(res, {
      username: analytics.username,
      profileUrl: analytics.profileUrl,
      avatarUrl: analytics.avatarUrl,
      bio: analytics.bio,
      location: analytics.location,
      followers: analytics.followers,
      following: analytics.following,
      publicRepos: analytics.publicRepos,
      source: analytics.source,
    });
  }),
);

githubRouter.get(
  '/repos',
  asyncHandler(async (_req, res) => {
    const analytics = await getAnalytics();
    ok(res, analytics.repos, { source: analytics.source, count: analytics.repos.length });
  }),
);

githubRouter.get(
  '/analytics',
  // Public and cached. Forcing a refetch costs GitHub rate limit, so that is POST /sync (owner only).
  asyncHandler(async (_req, res) => {
    ok(res, await getAnalytics(false));
  }),
);

githubRouter.post(
  '/sync',
  requireAuth,
  asyncHandler(async (req, res) => {
    clearGithubCache();
    const analytics = await getAnalytics(true);
    let persisted = false;

    if (await databaseHealthyCached()) {
      await prisma.githubSnapshot.create({
        data: {
          username: analytics.username,
          followers: analytics.followers,
          following: analytics.following,
          publicRepos: analytics.publicRepos,
          totalStars: analytics.totalStars,
          totalForks: analytics.totalForks,
          languages: analytics.languages as never,
          topics: analytics.specializations as never,
          specializations: analytics.specializations as never,
          activity: analytics.activity as never,
          streak: analytics.cadence as never,
          score: analytics.score as never,
        },
      });
      persisted = true;
      await prisma.auditLog
        .create({
          data: {
            userId: req.auth?.sub ?? null,
            action: 'SYNC',
            entity: 'GithubSnapshot',
            summary: `Synced ${analytics.repos.length} repositories`,
            metadata: { source: analytics.source } as never,
          },
        })
        .catch(() => undefined);
    }

    ok(res, { ...analytics, persisted });
  }),
);

githubRouter.get(
  '/history',
  requireAuth,
  asyncHandler(async (_req, res) => {
    if (!(await databaseHealthyCached())) return ok(res, []);
    const snapshots = await prisma.githubSnapshot.findMany({ orderBy: { capturedAt: 'desc' }, take: 30 });
    ok(res, snapshots);
  }),
);
