import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BackLink } from '@/components/site/page-header';
import { getContent, getPost } from '@/lib/data';
import { LDate, T } from '@/lib/i18n';
import { articleSchema, breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';
import { slugify } from '@/lib/utils';

export const revalidate = 300;

export async function generateStaticParams() {
  const content = await getContent();
  return content.posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Article not found' };
  return pageMeta({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: 'article',
    article: { publishedTime: post.publishedAt, tags: post.tags },
  });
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
    <div className="mx-auto max-w-[1120px] px-4 pt-[100px] pb-20 sm:px-6">
      {jsonLd(articleSchema(post, content.profile))}
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/blog' },
          { name: post.title, url: `/blog/${post.slug}` },
        ]),
      )}

      <article>
        <BackLink href="/blog" k="blog.back" />

        <header className="rise-solid mt-6 border-b border-[var(--sage)] pb-8">
          <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[13px] text-[var(--text-dim)]">
            <span className="text-[var(--sage-ink)]">{post.category}</span>
            <time dateTime={post.publishedAt} className="font-mono text-[12.5px]">
              <LDate value={post.publishedAt} />
            </time>
            <span>
              <span className="font-mono text-[12.5px]">{post.readingMinutes}</span> <T k="blog.min" />
            </span>
          </p>
          <div lang="en">
            <h1 className="mt-3 max-w-[46rem] font-display text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.06] font-bold">
              {post.title}
            </h1>
            <p className="mt-4 max-w-[42rem] text-[16.5px] leading-relaxed text-[var(--text-muted)]">
              {post.excerpt}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            <div className="prose-garden" lang="en">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h2: ({ children }) => {
                    const text = String(children);
                    return <h2 id={slugify(text)}>{children}</h2>;
                  },
                  // Long code lines scroll, so the block must be reachable by keyboard.
                  pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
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

            <div className="mt-12 flex max-w-[42rem] flex-wrap items-center justify-between gap-4 border-t border-[var(--sage)] pt-6">
              <span>
                <span className="block text-[14.5px] font-medium">{content.profile.fullName}</span>
                <span className="block text-[13px] text-[var(--text-dim)]">{content.profile.role}</span>
              </span>
              <Button asChild variant="outline" size="sm">
                <Link href="/#contact">
                  <T k="blog.discuss" />
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-[96px] lg:self-start">
            {headings.length > 0 ? (
              <nav aria-labelledby="toc" className="hidden lg:block">
                <h2 id="toc" className="font-display text-[17px]">
                  <T k="blog.toc" />
                </h2>
                <ul className="mt-3 space-y-2.5 border-l border-[var(--sage)] pl-4" lang="en">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="text-[13px] leading-snug text-[var(--text-dim)] transition-colors hover:text-[var(--accent)]"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {related.length > 0 ? (
              <div>
                <h2 className="font-display text-[17px]">
                  <T k="blog.keepReading" />
                </h2>
                <ul className="mt-3 space-y-3.5">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/blog/${item.slug}`}
                        className="text-[13.5px] leading-snug text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
                      >
                        {item.title}
                      </Link>
                      <span className="mt-1 block text-[12.5px] text-[var(--text-dim)]">
                        <span className="font-mono">{item.readingMinutes}</span> <T k="blog.min" />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </article>
    </div>
  );
}
