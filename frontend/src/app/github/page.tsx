import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Github, Radar } from 'lucide-react';
import { GithubSection } from '@/components/sections/github';
import { getGithubAnalytics } from '@/lib/data';
import { breadcrumbSchema, jsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'GitHub analytics — the public record',
  description:
    'Language distribution, inferred specializations, repository hygiene scores and contribution cadence derived from public GitHub activity.',
  alternates: { canonical: '/github' },
};

export default async function GithubPage() {
  const analytics = await getGithubAnalytics();
  return (
    <div className="pt-[68px]">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'GitHub', url: '/github' },
        ]),
      )}
      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <div className="flex gap-2">
            <Link
              href="/career-lab"
              className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--line-strong)] px-3 py-2 font-mono text-[11px] tracking-[0.09em] text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Radar className="h-3.5 w-3.5" />
              Career Lab
            </Link>
            <a
              href={analytics.profileUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--line-strong)] px-3 py-2 font-mono text-[11px] tracking-[0.09em] text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Github className="h-3.5 w-3.5" />@{analytics.username}
            </a>
          </div>
        </div>
      </div>
      <GithubSection analytics={analytics} />
    </div>
  );
}
