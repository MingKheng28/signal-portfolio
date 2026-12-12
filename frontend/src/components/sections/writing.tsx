'use client';

import Link from 'next/link';
import { ArrowUpRight, Clock, Eye } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Post } from '@/content';

const CATEGORY_COLOR: Record<string, string> = {
  Security: 'var(--color-alert-400)',
  'Real-time': 'var(--color-pulse-400)',
  Backend: 'var(--color-forge-400)',
  Career: 'var(--color-verify-400)',
  Engineering: 'var(--color-signal-400)',
};

export function Writing({ posts, limit = 4 }: { posts: Post[]; limit?: number }) {
  const { t } = useLocale();
  const visible = posts.slice(0, limit);

  return (
    <Section
      id="blog"
      kicker={t('section.blogKicker')}
      title={t('section.blog')}
      tone="pulse"
      intro="Long-form notes on the decisions that are easy to get wrong: token lifecycles, event replay, transaction boundaries."
      aside={
        <Button asChild variant="outline" size="sm">
          <Link href="/blog">
            {t('blog.all')}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((post, i) => {
          const color = CATEGORY_COLOR[post.category] ?? 'var(--color-signal-400)';
          return (
            <Reveal key={post.slug} delay={i * 0.06}>
              <article className="panel group relative h-full overflow-hidden rounded-[12px] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--line-strong)]">
                <span
                  className="absolute inset-x-0 top-0 h-[2px] opacity-70"
                  style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
                />
                <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.12em] uppercase">
                  <span style={{ color }}>{post.category}</span>
                  <span className="text-[var(--text-faint)]">{formatDate(post.publishedAt)}</span>
                  <span className="ml-auto flex items-center gap-1 text-[var(--text-faint)]">
                    <Clock className="h-3 w-3" />
                    {post.readingMinutes} {t('blog.min')}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-[19px] leading-snug font-semibold tracking-tight">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors group-hover:text-[var(--accent)]"
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-dim)]">{post.excerpt}</p>

                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {post.tags.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--accent)] uppercase transition-opacity hover:opacity-80"
                  >
                    {t('blog.read')}
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  {post.views ? (
                    <span className="flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-faint)]">
                      <Eye className="h-3 w-3" />
                      {post.views}
                    </span>
                  ) : null}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
