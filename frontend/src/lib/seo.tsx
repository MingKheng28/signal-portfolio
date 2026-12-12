import type { Profile, Social } from '@/content';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export function personSchema(profile: Profile, socials: Social[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    alternateName: profile.handle,
    jobTitle: profile.role,
    description: profile.summary,
    email: `mailto:${profile.email}`,
    url: SITE,
    image: profile.avatarUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Biên Hòa',
      addressRegion: 'Đồng Nai',
      addressCountry: 'VN',
    },
    sameAs: socials.filter((s) => s.url && !s.url.startsWith('mailto:')).map((s) => s.url),
    knowsAbout: [
      'Node.js',
      'TypeScript',
      'Spring Boot',
      'PostgreSQL',
      'Real-time systems',
      'Authentication',
      'React',
      'Next.js',
    ],
    knowsLanguage: ['vi', 'en'],
    worksFor: { '@type': 'Organization', name: 'Independent' },
  };
}

export function websiteSchema(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${profile.fullName} — SIGNAL`,
    url: SITE,
    inLanguage: ['en', 'vi'],
    author: { '@type': 'Person', name: profile.fullName },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/blog?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function profilePageSchema(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `${profile.fullName} — Portfolio`,
    url: SITE,
    mainEntity: personSchema(profile, []),
    dateModified: new Date().toISOString(),
  };
}

export function articleSchema(
  post: { title: string; excerpt: string; slug: string; publishedAt: string; tags: string[] },
  profile: Profile,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url: `${SITE}/blog/${post.slug}`,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    keywords: post.tags.join(', '),
    author: { '@type': 'Person', name: profile.fullName, url: SITE },
    publisher: { '@type': 'Person', name: profile.fullName },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/blog/${post.slug}` },
    inLanguage: 'en',
  };
}

export function creativeWorkSchema(
  project: { title: string; tagline: string; slug: string; stack: string[]; repoUrl: string },
  profile: Profile,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    description: project.tagline,
    url: `${SITE}/work/${project.slug}`,
    codeRepository: project.repoUrl || undefined,
    programmingLanguage: project.stack,
    author: { '@type': 'Person', name: profile.fullName },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE}${item.url}`,
    })),
  };
}

export function jsonLd(value: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value) }} />;
}
