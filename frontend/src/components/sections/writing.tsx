'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Ledge, Wall } from '@/components/garden/plant';
import { Section, Reveal } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Post } from '@/content';

/** One line of the journal. Shared by the homepage and /blog. */
export function JournalEntry({
  post,
  heading: Heading = 'h3',
  showMeta = false,
}: {
  post: Post;
  heading?: 'h2' | 'h3';
  showMeta?: boolean;
}) {
  const { t, dateLocale } = useLocale();
  return (
    <article className="group relative grid gap-x-8 gap-y-1 border-b border-[var(--line)] py-6 transition-colors hover:border-[var(--sage)] sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-baseline">
      <time dateTime={post.publishedAt} className="font-mono text-[12.5px] text-[var(--text-dim)]">
        {formatDate(post.publishedAt, dateLocale)}
      </time>
      <div className="min-w-0" lang="en">
        <Heading className="font-display text-[22px] leading-snug">
          <Link
            href={`/blog/${post.slug}`}
            className="transition-colors group-hover:text-[var(--accent)] after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </Heading>
        <p className="mt-1 truncate text-[14px] text-[var(--text-dim)]">{post.excerpt}</p>
        {showMeta ? (
          <p className="mt-1.5 text-[12.5px] text-[var(--text-faint)]">
            {[post.category, ...post.tags.filter((tag) => tag !== post.category)].join(', ')}
          </p>
        ) : null}
      </div>
      <span className="text-[13px] whitespace-nowrap text-[var(--text-dim)]">
        <span className="font-mono tabular-nums">{post.readingMinutes}</span> {t('blog.min')}
      </span>
    </article>
  );
}

export function Writing({ posts, limit = 4 }: { posts: Post[]; limit?: number }) {
  const { t } = useLocale();
  return (
    <Section
      id="blog"
      kicker={t('section.blogKicker')}
      title={t('section.blog')}
      intro={t('blog.intro')}
      scenery={
        <>
          <Ledge name="moss" />
          <Wall name="blog" />
        </>
      }
      aside={
        <Button asChild variant="outline" size="sm">
          <Link href="/blog">
            {t('blog.all')}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      }
    >
      <Reveal className="border-t border-[var(--line)]">
        {posts.slice(0, limit).map((post) => (
          <JournalEntry key={post.slug} post={post} />
        ))}
      </Reveal>
    </Section>
  );
}
