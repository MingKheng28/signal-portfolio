import type { Project } from '@/content';

/** Screenshots ship with the web app, so a project stored without a cover takes the bundled one. */
export function withCovers(projects: Project[], source: Project[]): Project[] {
  return projects.map((project) => ({
    ...project,
    coverImage:
      project.coverImage || source.find((candidate) => candidate.slug === project.slug)?.coverImage || '',
  }));
}
