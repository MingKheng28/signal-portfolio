import { cache } from 'react';
import { seedContent, type Content, type GithubData } from '@/content';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';
const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE_MODE === 'true';

async function apiGet<T>(path: string, timeoutMs = 2500): Promise<T | null> {
  if (OFFLINE) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { Accept: 'application/json' },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { success: boolean; data: T };
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * Single read path for every page. The API is preferred; the bundled seed is the
 * guaranteed fallback, so the site is never empty — with or without a database.
 */
export const getContent = cache(async (): Promise<Content> => {
  const remote = await apiGet<Content>('/content');
  const base = remote
    ? { ...seedContent, ...remote, profile: { ...seedContent.profile, ...remote.profile } }
    : seedContent;

  const { sanityEnabled, fetchSanityContent } = await import('@/lib/cms/sanity');
  if (sanityEnabled) {
    const editorial = await fetchSanityContent();
    if (editorial)
      return { ...base, ...editorial, profile: { ...base.profile, ...(editorial.profile ?? {}) } } as Content;
  }
  return base;
});

export const getProject = cache(async (slug: string) => {
  const content = await getContent();
  return content.projects.find((p) => p.slug === slug) ?? null;
});

export const getPost = cache(async (slug: string) => {
  const content = await getContent();
  return content.posts.find((p) => p.slug === slug) ?? null;
});

export interface GithubAnalytics extends GithubData {
  quality?: { name: string; score: number; signals: { label: string; pass: boolean; weight: number }[] }[];
  score?: {
    overall: number;
    breakdown: { label: string; value: number }[];
    followers: number;
    publicRepos: number;
    accountAgeDays: number;
  };
  activity?: { date: string; count: number; level: number }[];
  cadence?: { currentStreak: number; longestStreak: number; activeDays: number; lastActive: string | null };
  source?: 'live' | 'seed';
  capturedAt?: string;
}

export const getGithubAnalytics = cache(async (): Promise<GithubAnalytics> => {
  const remote = await apiGet<GithubAnalytics>('/github/analytics', 6000);
  const content = await getContent();
  if (remote) return { ...content.github, ...remote };
  return { ...content.github, source: 'seed' };
});

export const API_BASE_URL = API_BASE;

/** Browser-side client used by the dashboard and the career lab. */
export async function clientApi<T>(path: string, init?: RequestInit & { token?: string | null }): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  if (init?.token) headers.set('Authorization', `Bearer ${init.token}`);
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  const json = await res
    .json()
    .catch(() => ({ success: false, error: { message: 'Invalid server response' } }));
  if (!res.ok || json.success === false) {
    throw new Error(json.error?.message ?? `Request failed (${res.status})`);
  }
  return json.data as T;
}
