import { createClient } from '@sanity/client';
import type { Content } from '@/content';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? '2026-01-01';
const token = process.env.SANITY_API_TOKEN;

export const sanityEnabled =
  Boolean(projectId) && (process.env.NEXT_PUBLIC_CMS_PROVIDER ?? 'local') === 'sanity';

export const sanity = sanityEnabled
  ? createClient({
      projectId: projectId!,
      dataset,
      apiVersion,
      token: token || undefined,
      useCdn: !token,
      perspective: 'published',
    })
  : null;

const CONTENT_QUERY = `*[_type == "siteContent"][0]{
  profile, socials, stats, experience, education, skills, projects, posts,
  certifications, roadmap, goals, contributions, testimonials, github, resume
}`;

/**
 * Optional Sanity CMS layer. When NEXT_PUBLIC_CMS_PROVIDER=sanity and a project
 * id is configured, editorial content comes from Sanity; otherwise the built-in
 * Postgres CMS (or the bundled seed) is used. The schema mirrors database/seed.
 */
export async function fetchSanityContent(): Promise<Partial<Content> | null> {
  if (!sanity) return null;
  try {
    const result = await sanity.fetch<Partial<Content> | null>(CONTENT_QUERY);
    return result ?? null;
  } catch {
    return null;
  }
}

export const POSTS_QUERY = `*[_type == "post" && status == "published"] | order(publishedAt desc){
  "slug": slug.current, title, excerpt, content, category, tags, readingMinutes, publishedAt, coverImage
}`;

export async function fetchSanityPosts() {
  if (!sanity) return null;
  try {
    return await sanity.fetch<Content['posts']>(POSTS_QUERY);
  } catch {
    return null;
  }
}
