import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Work } from '@/components/sections/work';
import { getContent } from '@/lib/data';
import { breadcrumbSchema, jsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Work — systems, case studies and architecture',
  description:
    'Selected engineering work: SSO identity, real-time CRM, Spring Boot commerce core, multi-tenant chat and this portfolio platform.',
  alternates: { canonical: '/work' },
};

export default async function WorkPage() {
  const content = await getContent();
  return (
    <div className="pt-[68px]">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/work' },
        ]),
      )}
      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        <header className="mt-6 max-w-2xl">
          <span className="mono-label !text-[var(--color-data-400)]">04 — Systems, not screenshots</span>
          <h1 className="mt-3 font-display text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.03] font-bold tracking-[-0.035em]">
            Selected work
          </h1>
          <p className="mt-3.5 text-[15px] leading-relaxed text-[var(--text-dim)]">
            {content.projects.length} systems across identity, real-time infrastructure, commerce and the web.
            Each case study states the problem, the architectural decision and the failure paths it survives.
          </p>
        </header>
      </div>
      <Work projects={content.projects} />
    </div>
  );
}
