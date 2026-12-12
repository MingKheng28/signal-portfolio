'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Clock, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/controls';
import { Badge } from '@/components/ui/card';
import { useDebounced } from '@/components/dashboard/shell';
import { formatDate } from '@/lib/utils';
import type { Post } from '@/content';

const CATEGORY_COLOR: Record<string, string> = {
  Security: 'var(--color-alert-400)',
  'Real-time': 'var(--color-pulse-400)',
  Backend: 'var(--color-forge-400)',
  Career: 'var(--color-verify-400)',
  Engineering: 'var(--color-signal-400)',
};

export function PostList({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('recent');
  const debounced = useDebounced(query);

  const categories = useMemo(() => ['all', ...new Set(posts.map((p) => p.category))], [posts]);

  const visible = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    let list = posts.filter((post) => {
      const matchesCategory = category === 'all' || post.category === category;
      const matchesQuery =
        !q ||
        `${post.title} ${post.excerpt} ${post.tags.join(' ')} ${post.content}`.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
    list = [...list].sort((a, b) => {
      if (sort === 'reading') return a.readingMinutes - b.readingMinutes;
      if (sort === 'title') return a.title.localeCompare(b.title);
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
    return list;
  }, [posts, debounced, category, sort]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-faint)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, tags and body text…"
            className="h-10 py-0 pl-9"
          />
        </div>
        <Select
          label="Category"
          value={category}
          onChange={setCategory}
          options={categories.map((c) => ({ value: c, label: c === 'all' ? 'All categories' : c }))}
        />
        <Select
          label="Sort"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'recent', label: 'Newest first' },
            { value: 'reading', label: 'Shortest read' },
            { value: 'title', label: 'Title A–Z' },
          ]}
        />
      </div>

      <p className="mt-3 font-mono text-[11px] text-[var(--text-faint)]">
        {visible.length} of {posts.length} articles
      </p>

      <motion.div layout className="mt-5 grid gap-4 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {visible.map((post, i) => {
            const color = CATEGORY_COLOR[post.category] ?? 'var(--color-signal-400)';
            return (
              <motion.article
                key={post.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.24) }}
                className="panel group relative overflow-hidden rounded-[12px] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--line-strong)]"
              >
                <span
                  className="absolute inset-x-0 top-0 h-[2px] opacity-70"
                  style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
                />
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.12em] uppercase">
                  <span style={{ color }}>{post.category}</span>
                  <span className="text-[var(--text-faint)]">{formatDate(post.publishedAt)}</span>
                  <span className="ml-auto flex items-center gap-1 text-[var(--text-faint)]">
                    <Clock className="h-3 w-3" />
                    {post.readingMinutes} min
                  </span>
                </div>
                <h2 className="mt-3 font-display text-[20px] leading-snug font-semibold tracking-tight">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors group-hover:text-[var(--accent)]"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--text-dim)]">{post.excerpt}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 border-t border-[var(--line)] pt-3.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--accent)] uppercase transition-opacity hover:opacity-80"
                >
                  Read article
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 ? (
        <p className="py-16 text-center font-mono text-[13px] text-[var(--text-dim)]">
          No articles match “{query}”.
        </p>
      ) : null}
    </div>
  );
}
