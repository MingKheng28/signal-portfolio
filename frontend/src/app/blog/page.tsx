import type { Metadata } from 'next';
import { PostList } from '@/components/blog/post-list';
import { BackLink, PageHeader } from '@/components/site/page-header';
import { getContent } from '@/lib/data';
import { breadcrumbSchema, jsonLd, pageMeta } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Writing: engineering field notes',
  description:
    'Long-form engineering writing on SSO and token lifecycles, real-time event logs, Spring Boot concurrency and treating a portfolio as a system.',
  path: '/blog',
});

export default async function BlogPage() {
  const content = await getContent();
  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-[100px] pb-20 sm:px-6">
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/blog' },
        ]),
      )}
      <BackLink />
      <PageHeader className="mt-6" kicker="section.blogKicker" title="section.blog" intro="blog.intro" />
      <div className="mt-9">
        <PostList posts={content.posts} />
      </div>
    </div>
  );
}
