import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

export interface GithubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  fork: boolean;
  archived: boolean;
  license: { spdx_id: string } | null;
  pushed_at: string | null;
  created_at: string;
}

export interface GithubUserRaw {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string;
  html_url: string;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

const cache = new Map<string, { at: number; value: unknown }>();

async function ghFetch<T>(path: string): Promise<T> {
  const key = path;
  const hit = cache.get(key);
  const ttl = env.GITHUB_CACHE_TTL_SECONDS * 1000;
  if (hit && Date.now() - hit.at < ttl) return hit.value as T;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'signal-portfolio',
  };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;

  const res = await fetch(`${env.GITHUB_API_BASE}${path}`, { headers, signal: AbortSignal.timeout(12_000) });
  if (!res.ok) {
    throw new Error(`GitHub ${res.status} on ${path}: ${(await res.text()).slice(0, 180)}`);
  }
  const value = (await res.json()) as T;
  cache.set(key, { at: Date.now(), value });
  return value;
}

export function clearGithubCache() {
  cache.clear();
}

export async function fetchUser(username = env.GITHUB_USERNAME): Promise<GithubUserRaw> {
  return ghFetch<GithubUserRaw>(`/users/${encodeURIComponent(username)}`);
}

export async function fetchRepos(username = env.GITHUB_USERNAME): Promise<GithubRepoRaw[]> {
  const repos: GithubRepoRaw[] = [];
  for (let page = 1; page <= 5; page += 1) {
    const batch = await ghFetch<GithubRepoRaw[]>(
      `/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&sort=pushed`,
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

export async function fetchEvents(username = env.GITHUB_USERNAME) {
  try {
    return await ghFetch<Array<{ type: string; created_at: string; repo: { name: string } }>>(
      `/users/${encodeURIComponent(username)}/events/public?per_page=100`,
    );
  } catch (err) {
    logger.warn({ err }, 'GitHub events unavailable');
    return [];
  }
}

export async function fetchLanguages(fullName: string): Promise<Record<string, number>> {
  try {
    return await ghFetch<Record<string, number>>(`/repos/${fullName}/languages`);
  } catch {
    return {};
  }
}
