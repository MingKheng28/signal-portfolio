import { cache } from 'react';
import { seedContent, type Content, type GithubData } from '@/content';
import { withCovers } from '@/lib/covers';
import { withTranslations } from '@/lib/translations';
import { readingTime } from '@/lib/utils';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';
const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE_MODE === 'true';

/** False when the web app is deployed without the API: nothing may call it, visitors' browsers included. */
export const API_ENABLED = !OFFLINE;

/** The timeout leaves room for a serverless API and its database to wake up; visitors get cached pages meanwhile. */
async function apiGet<T>(path: string, timeoutMs = 8000): Promise<T | null> {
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
    ? {
        ...seedContent,
        ...remote,
        profile: { ...seedContent.profile, ...remote.profile },
        experience: withTranslations(remote.experience ?? [], seedContent.experience, 'company', [
          'role',
          'summary',
          'highlights',
        ]),
        education: withTranslations(remote.education ?? [], seedContent.education, 'institution', [
          'institution',
          'degree',
          'field',
          'grade',
        ]),
        certifications: withTranslations(remote.certifications ?? [], seedContent.certifications, 'name', [
          'name',
          'issuer',
        ]),
        projects: withCovers(
          withTranslations(remote.projects ?? [], seedContent.projects, 'slug', ['tagline']),
          seedContent.projects,
        ),
      }
    : seedContent;

  const { sanityEnabled, fetchSanityContent } = await import('@/lib/cms/sanity');
  if (sanityEnabled) {
    const editorial = await fetchSanityContent();
    if (editorial)
      return finalize({
        ...base,
        ...editorial,
        profile: { ...base.profile, ...(editorial.profile ?? {}) },
      } as Content);
  }
  return finalize(base);
});

/** Values derived from others, whatever the source: reading time always follows the body. */
function finalize(content: Content): Content {
  return {
    ...content,
    posts: content.posts.map((post) => ({ ...post, readingMinutes: readingTime(post.content) })),
  };
}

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
  const remote = await apiGet<GithubAnalytics>('/github/analytics', 15_000);
  const content = await getContent();
  if (remote) return { ...content.github, ...remote };
  return { ...content.github, source: 'seed' };
});

export const API_BASE_URL = API_BASE;

/** Browser-side client used by the dashboard and the career lab. */
/**
 * Set by the dashboard session: trades the refresh cookie for a new access token,
 * or resolves null (and signs out) when the session cannot be renewed.
 */
let refreshAccessToken: (() => Promise<string | null>) | null = null;
export function setAccessTokenRefresher(fn: (() => Promise<string | null>) | null) {
  refreshAccessToken = fn;
}

export async function clientApi<T>(path: string, init?: RequestInit & { token?: string | null }): Promise<T> {
  if (!API_ENABLED) throw new Error('The API is not connected in this deployment.');
  const send = (token: string | null | undefined) => {
    const headers = new Headers(init?.headers);
    // A FormData body needs the browser to set its own multipart boundary.
    if (!(init?.body instanceof FormData)) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  };
  let res = await send(init?.token);
  // Access tokens live 15 minutes: renew once and retry instead of failing the call.
  if (res.status === 401 && init?.token && refreshAccessToken) {
    const fresh = await refreshAccessToken();
    if (fresh) res = await send(fresh);
  }
  // Deletes answer 204 with no body.
  if (res.status === 204) return undefined as T;
  const json = await res
    .json()
    .catch(() => ({ success: false, error: { message: 'Invalid server response' } }));
  if (!res.ok || json.success === false) {
    const fields = Object.entries((json.error?.details ?? {}) as Record<string, string[]>)
      .map(([field, issues]) => `${field}: ${issues}`)
      .join('; ');
    const message = json.error?.message ?? `Request failed (${res.status})`;
    throw new Error(fields ? `${message} (${fields})` : message);
  }
  return json.data as T;
}
