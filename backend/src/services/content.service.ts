import { loadSeed, type SeedContent } from '../data/seed.js';
import { readingMinutes } from '../lib/reading.js';
import { databaseHealthyCached, prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';

export type Collection =
  | 'profile'
  | 'socials'
  | 'stats'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'posts'
  | 'certifications'
  | 'roadmap'
  | 'goals'
  | 'contributions'
  | 'testimonials'
  | 'github'
  | 'resume';

/**
 * Read path: PostgreSQL when reachable, bundled seed otherwise. The public site
 * therefore renders identically with or without a database — never an empty shell.
 */
export async function readContent(): Promise<SeedContent> {
  return withReadingTime(await readContentRaw());
}

function withReadingTime(content: SeedContent): SeedContent {
  return {
    ...content,
    posts: (content.posts as { content?: string }[]).map((p) => ({
      ...p,
      readingMinutes: readingMinutes(p.content),
    })),
  } as SeedContent;
}

async function readContentRaw(): Promise<SeedContent> {
  const seed = loadSeed();
  if (!(await databaseHealthyCached())) return seed;

  try {
    const [
      profile,
      socials,
      experience,
      education,
      skills,
      projects,
      posts,
      certifications,
      roadmap,
      goals,
      contributions,
      testimonials,
    ] = await Promise.all([
      prisma.profile.findUnique({ where: { id: 'singleton' } }),
      prisma.socialLink.findMany({ orderBy: { order: 'asc' } }),
      prisma.experience.findMany({ where: { published: true }, orderBy: { order: 'asc' } }),
      prisma.education.findMany({ orderBy: { order: 'asc' } }),
      prisma.skill.findMany({ orderBy: { order: 'asc' } }),
      prisma.project.findMany({ where: { published: true }, orderBy: { order: 'asc' } }),
      prisma.post.findMany({ where: { status: 'PUBLISHED' }, orderBy: { publishedAt: 'desc' } }),
      prisma.certification.findMany({ orderBy: { order: 'asc' } }),
      prisma.roadmapItem.findMany({ orderBy: { order: 'asc' } }),
      prisma.careerGoal.findMany({ orderBy: { order: 'asc' } }),
      prisma.openSourceContribution.findMany({ orderBy: { mergedAt: 'desc' } }),
      prisma.testimonial.findMany({ orderBy: { order: 'asc' } }),
    ]);

    if (!profile) return seed;

    return {
      ...seed,
      profile: {
        ...seed.profile,
        ...profile,
        languages: profile.languages,
        interests: profile.interests,
      } as SeedContent['profile'],
      socials: socials.length ? socials : seed.socials,
      experience: experience.length ? experience : seed.experience,
      education: education.length ? education : seed.education,
      skills: skills.length ? skills : seed.skills,
      projects: projects.length ? projects : seed.projects,
      posts: posts.length ? posts : seed.posts,
      certifications: certifications.length ? certifications : seed.certifications,
      roadmap: roadmap.length ? roadmap : seed.roadmap,
      goals: goals.length ? goals : seed.goals,
      contributions: contributions.length ? contributions : seed.contributions,
      testimonials: testimonials.length ? testimonials : seed.testimonials,
    } as SeedContent;
  } catch (err) {
    logger.warn({ err }, 'Content read fell back to seed');
    return seed;
  }
}

export async function readCollection(name: Collection) {
  const content = await readContent();
  return content[name];
}

export async function contentSource(): Promise<'database' | 'seed'> {
  return (await databaseHealthyCached()) ? 'database' : 'seed';
}
