import type { Metadata } from 'next';
import { Roadmap } from '@/components/sections/roadmap';
import { Goals } from '@/components/sections/goals';
import { OpenSource } from '@/components/sections/opensource';
import { BackLink } from '@/components/site/page-header';
import { getContent } from '@/lib/data';
import { breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Roadmap and goals',
  description:
    'What I am learning and building next: quarterly roadmap items with a definition of done, career goals with milestones, and open source work.',
  path: '/roadmap',
});

export default async function RoadmapPage() {
  const content = await getContent();
  return (
    <div className="pt-[100px]">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Roadmap', url: '/roadmap' },
        ]),
      )}
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <BackLink />
      </div>
      <Roadmap items={content.roadmap} heading="h1" />
      <Goals goals={content.goals} />
      <OpenSource contributions={content.contributions} />
    </div>
  );
}
