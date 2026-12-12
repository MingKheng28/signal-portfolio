import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/data';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/work`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/resume`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE}/github`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE}/career-lab`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const projects: MetadataRoute.Sitemap = content.projects.map((project) => ({
    url: `${SITE}/work/${project.slug}`,
    lastModified: project.endDate ? new Date(project.endDate) : now,
    changeFrequency: 'monthly',
    priority: project.featured ? 0.8 : 0.6,
  }));

  const posts: MetadataRoute.Sitemap = content.posts.map((post) => ({
    url: `${SITE}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'yearly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...projects, ...posts];
}
