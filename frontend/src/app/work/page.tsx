import type { Metadata } from 'next';
import { Work } from '@/components/sections/work';
import { BackLink } from '@/components/site/page-header';
import { getContent } from '@/lib/data';
import { breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Work: case studies and architecture',
  description:
    'Selected engineering work: SSO identity, real-time CRM, Spring Boot commerce core, multi-tenant chat and this portfolio platform.',
  path: '/work',
});

export default async function WorkPage() {
  const content = await getContent();
  return (
    <div className="pt-[100px]">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/work' },
        ]),
      )}
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <BackLink />
      </div>
      <Work projects={content.projects} heading="h1" />
    </div>
  );
}
