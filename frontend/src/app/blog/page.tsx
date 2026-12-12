import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PostList } from '@/components/blog/post-list';
import { Reveal } from '@/components/ui/section';
import { getContent } from '@/lib/data';
import { breadcrumbSchema, jsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Writing — engineering notes',
  description:
    'Long-form engineering writing on SSO and token lifecycles, real-time event logs, Spring Boot concurrency and treating a portfolio as a system.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const content = await getContent();
  return (
    <div className="pt-[104px]">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/blog' },
        ]),
      )}
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        <Reveal>
          <header className="mt-6 border-b border-[var(--line)] pb-7">
            <span className="mono-label !text-[var(--color-pulse-400)]">05 — Notes from the build</span>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.03] font-bold tracking-[-0.035em]">
              Writing
            </h1>
            <p className="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-dim)]">
              I write to verify I understand something. These are the decisions that are easy to get wrong and
              expensive to fix later.
            </p>
          </header>
        </Reveal>
        <div className="mt-8 pb-20">
          <PostList posts={content.posts} />
        </div>
      </div>
    </div>
  );
}
