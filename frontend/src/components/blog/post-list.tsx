'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/controls';
import { JournalEntry } from '@/components/sections/writing';
import { useDebounced } from '@/components/dashboard/shell';
import { useLocale } from '@/lib/i18n';
import type { Post } from '@/content';

export function PostList({ posts }: { posts: Post[] }) {
  const { t } = useLocale();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('recent');
  const debounced = useDebounced(query);

  const categories = useMemo(() => ['all', ...new Set(posts.map((p) => p.category))], [posts]);

  const visible = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    const list = posts.filter((post) => {
      const matchesCategory = category === 'all' || post.category === category;
      const matchesQuery =
        !q ||
        `${post.title} ${post.excerpt} ${post.tags.join(' ')} ${post.content}`.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
    return [...list].sort((a, b) => {
      if (sort === 'reading') return a.readingMinutes - b.readingMinutes;
      if (sort === 'title') return a.title.localeCompare(b.title);
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }, [posts, debounced, category, sort]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-faint)]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('blog.search')}
            aria-label={t('blog.search')}
            className="h-10 py-0 pl-9"
          />
        </div>
        <Select
          label={t('blog.category')}
          value={category}
          onChange={setCategory}
          options={categories.map((c) => ({ value: c, label: c === 'all' ? t('blog.allCategories') : c }))}
        />
        <Select
          label={t('work.sort')}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'recent', label: t('blog.newest') },
            { value: 'reading', label: t('blog.shortest') },
            { value: 'title', label: t('blog.byTitle') },
          ]}
        />
      </div>

      <p className="mt-3 text-[13px] text-[var(--text-dim)]" role="status">
        {t('blog.count', { shown: visible.length, total: posts.length })}
      </p>

      <div className="mt-4 border-t border-[var(--line)]">
        {visible.map((post) => (
          <JournalEntry key={post.slug} post={post} heading="h2" showMeta />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-14 text-center text-[14px] text-[var(--text-dim)]">{t('blog.noMatch', { query })}</p>
      ) : null}
    </div>
  );
}
