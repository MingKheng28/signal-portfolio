import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowUpRight, Clock, ListTree } from 'lucide-react';
import { Badge } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/section';
import { getContent, getPost } from '@/lib/data';
import { articleSchema, breadcrumbSchema, jsonLd } from '@/lib/seo';
import { formatDate, slugify } from '@/lib/utils';

export const revalidate = 300;

export async function generateStaticParams() {
  const content = await getContent();
  return content.posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Article not found' };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      tags: post.tags,
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, content] = await Promise.all([getPost(slug), getContent()]);
  if (!post) notFound();

  const headings = [...post.content.matchAll(/^##\s+(.+)$/gm)].map((match) => ({
    text: match[1]!,
    id: slugify(match[1]!),
  }));
  const related = content.posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="pt-[104px]">
      {jsonLd(articleSchema(post, content.profile))}
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/blog' },
          { name: post.title, url: `/blog/${post.slug}` },
        ]),
      )}

      <article className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All writing
        </Link>

        <Reveal>
          <header className="mt-6 border-b border-[var(--line)] pb-8">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.14em] uppercase">
              <Badge tone="pulse">{post.category}</Badge>
              <span className="text-[var(--text-faint)]">{formatDate(post.publishedAt)}</span>
              <span className="flex items-center gap-1 text-[var(--text-faint)]">
                <Clock className="h-3 w-3" />
                {post.readingMinutes} min read
              </span>
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,4.8vw,3.2rem)] leading-[1.06] font-bold tracking-[-0.035em]">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[var(--text-muted)]">
              {post.excerpt}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
          </header>
        </Reveal>

        <div className="mt-9 grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
          <Reveal delay={0.05}>
            <div className="prose-signal max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h2: ({ children }) => {
                    const text = String(children);
                    return <h2 id={slugify(text)}>{children}</h2>;
                  },
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target={href?.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer noopener"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] font-display text-[13px] font-bold text-[var(--accent)]">
                  {content.profile.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </span>
                <span>
                  <span className="block text-[13.5px] font-medium">{content.profile.fullName}</span>
                  <span className="block font-mono text-[11px] text-[var(--text-faint)]">
                    {content.profile.role}
                  </span>
                </span>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/#contact">
                  Discuss this
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <aside className="hidden lg:sticky lg:top-[96px] lg:block lg:self-start">
            {headings.length > 0 ? (
              <nav aria-label="Table of contents" className="panel rounded-[11px] p-4">
                <h2 className="mono-label flex items-center gap-1.5">
                  <ListTree className="h-3.5 w-3.5 text-[var(--accent)]" />
                  On this page
                </h2>
                <ul className="mt-3 space-y-2">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="link-underline block text-[12.5px] leading-snug text-[var(--text-dim)] hover:text-[var(--accent)]"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {related.length > 0 ? (
              <div className="panel mt-4 rounded-[11px] p-4">
                <h2 className="mono-label">Keep reading</h2>
                <ul className="mt-3 space-y-3">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/blog/${item.slug}`}
                        className="block text-[13px] leading-snug font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
                      >
                        {item.title}
                      </Link>
                      <span className="mt-1 block font-mono text-[10.5px] text-[var(--text-faint)]">
                        {item.readingMinutes} min · {item.category}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </article>
      <div className="h-20" />
    </div>
  );
}
