import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export interface SeedContent {
  meta: { version: string; generatedAt: string; source: string; isSeed: boolean };
  profile: Record<string, unknown> & { fullName: string; email: string; githubHandle: string };
  socials: Record<string, unknown>[];
  stats: Record<string, unknown>[];
  experience: Record<string, unknown>[];
  education: Record<string, unknown>[];
  skills: Record<string, unknown>[];
  projects: Record<string, unknown>[];
  posts: Record<string, unknown>[];
  certifications: Record<string, unknown>[];
  roadmap: Record<string, unknown>[];
  goals: Record<string, unknown>[];
  contributions: Record<string, unknown>[];
  testimonials: Record<string, unknown>[];
  github: Record<string, unknown>;
  resume: Record<string, unknown>;
}

let cached: SeedContent | null = null;

/**
 * Canonical content lives in database/seed/content.json and is shared with the
 * web app, so the site is fully populated even with no database running.
 */
export function loadSeed(): SeedContent {
  if (cached) return cached;
  const path = fileURLToPath(new URL('../../../database/seed/content.json', import.meta.url));
  cached = JSON.parse(readFileSync(path, 'utf8')) as SeedContent;
  return cached;
}
