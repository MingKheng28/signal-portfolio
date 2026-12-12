import type { Metadata } from 'next';
import { Hero } from '@/components/sections/hero';
import { About } from '@/components/sections/about';
import { ExperienceSection } from '@/components/sections/experience';
import { Skills } from '@/components/sections/skills';
import { Work } from '@/components/sections/work';
import { Writing } from '@/components/sections/writing';
import { ResumeSection } from '@/components/sections/resume';
import { Certifications } from '@/components/sections/certifications';
import { Roadmap } from '@/components/sections/roadmap';
import { OpenSource } from '@/components/sections/opensource';
import { GithubSection } from '@/components/sections/github';
import { Goals } from '@/components/sections/goals';
import { Contact } from '@/components/sections/contact';
import { Marquee } from '@/components/ui/section';
import { getContent, getGithubAnalytics } from '@/lib/data';
import { profilePageSchema, jsonLd } from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: content.profile.seoTitle,
    description: content.profile.seoDescription,
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const [content, analytics] = await Promise.all([getContent(), getGithubAnalytics()]);

  return (
    <>
      {jsonLd(profilePageSchema(content.profile))}
      <Hero profile={content.profile} stats={content.stats} />
      <Marquee
        items={[
          'Node.js',
          'TypeScript',
          'Spring Boot 3',
          'PostgreSQL',
          'Prisma',
          'React 19',
          'Next.js 15',
          'WebSocket',
          'SSO / JWT',
          'Multi-tenant',
          'Docker',
          'CI/CD',
          'Three.js',
          'System design',
        ]}
      />
      <About profile={content.profile} />
      <ExperienceSection experience={content.experience} education={content.education} />
      <Skills skills={content.skills} />
      <Work projects={content.projects} limit={6} />
      <Writing posts={content.posts} limit={4} />
      <ResumeSection content={content} />
      <Certifications certifications={content.certifications} />
      <Roadmap items={content.roadmap} />
      <OpenSource contributions={content.contributions} />
      <GithubSection analytics={analytics} />
      <Goals goals={content.goals} />
      <Contact profile={content.profile} />
    </>
  );
}
