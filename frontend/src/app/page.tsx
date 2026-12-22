import type { Metadata } from 'next';
import { Garden } from '@/components/garden/garden';
import { Hero } from '@/components/sections/hero';
import { About } from '@/components/sections/about';
import { ExperienceSection } from '@/components/sections/experience';
import { Work } from '@/components/sections/work';
import { Writing } from '@/components/sections/writing';
import { Skills } from '@/components/sections/skills';
import { Contact } from '@/components/sections/contact';
import { getContent } from '@/lib/data';
import { profilePageSchema, jsonLd } from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: { absolute: content.profile.seoTitle },
    description: content.profile.seoDescription,
    alternates: { canonical: '/', types: { 'application/rss+xml': '/feed.xml' } },
  };
}

export default async function HomePage() {
  const content = await getContent();

  return (
    <Garden>
      {jsonLd(profilePageSchema(content.profile))}
      <Hero profile={content.profile} />
      <About profile={content.profile} certifications={content.certifications} stats={content.stats} />
      <ExperienceSection experience={content.experience} education={content.education} />
      <Work projects={content.projects} limit={3} />
      <Writing posts={content.posts} limit={4} />
      <Skills skills={content.skills} />
      <Contact profile={content.profile} socials={content.socials} />
    </Garden>
  );
}
