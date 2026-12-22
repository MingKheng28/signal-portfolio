import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { SiteNav } from '@/components/site/nav';
import { SiteFooter } from '@/components/site/footer';
import { ConsentBanner } from '@/components/site/consent';
import { AnalyticsScripts } from '@/components/site/analytics';
import { getContent } from '@/lib/data';
import { INTRO_SCRIPT } from '@/lib/garden/intro';
import { T } from '@/lib/i18n';
import { personSchema, websiteSchema } from '@/lib/seo';

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  axes: ['opsz', 'wdth'],
  variable: '--font-bricolage',
  display: 'swap',
});
const body = Be_Vietnam_Pro({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});
const mono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const p = content.profile;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return {
    metadataBase: new URL(siteUrl),
    title: { default: p.seoTitle, template: `%s · ${p.fullName}` },
    description: p.seoDescription,
    applicationName: `${p.fullName} — Portfolio`,
    authors: [{ name: p.fullName, url: `https://github.com/${p.githubHandle}` }],
    creator: p.fullName,
    keywords: [
      'portfolio',
      'software engineer',
      'fullstack',
      'backend',
      'Node.js',
      'TypeScript',
      'Spring Boot',
      'PostgreSQL',
      'resume',
      'ATS',
      p.fullName,
      ...(p.nickname ? [p.nickname] : []),
    ],
    alternates: {
      canonical: '/',
      types: { 'application/json': '/api/resume/json', 'application/rss+xml': '/feed.xml' },
    },
    openGraph: {
      type: 'profile',
      title: p.seoTitle,
      description: p.seoDescription,
      url: siteUrl,
      siteName: `${p.fullName} — Portfolio`,
      locale: 'en_US',
      alternateLocale: 'vi_VN',
      images: [{ url: '/api/og', width: 1200, height: 630, alt: `${p.fullName} — ${p.role}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: p.seoTitle,
      description: p.seoDescription,
      images: ['/api/og'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
    manifest: '/manifest.webmanifest',
    icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icon.svg' },
  };
}

export const viewport: Viewport = {
  // The site ignores the OS scheme and opens in light, so browser chrome does too.
  themeColor: '#f2f8f2',
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema(content.profile, content.socials)) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema(content.profile)) }}
        />
        {/* Scroll entrances start hidden. Without scripts nothing would show them. */}
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </head>
      <body className="min-h-dvh antialiased">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--accent-ink)]"
          >
            <T k="nav.skip" />
          </a>
          <SiteNav profile={content.profile} />
          <main id="main">{children}</main>
          <SiteFooter profile={content.profile} socials={content.socials} />
          <ConsentBanner />
          <AnalyticsScripts />
        </Providers>
      </body>
    </html>
  );
}
