import path from 'node:path';
import type { NextConfig } from 'next';
import { buildCsp } from './src/lib/csp';

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    key: 'Content-Security-Policy',
    value: buildCsp(process.env, { dev: process.env.NODE_ENV !== 'production' }),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Without a Clerk key, middleware.clerk.ts is not a Next file and pages are served with no middleware.
  pageExtensions: [
    ...(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? ['clerk.ts'] : []),
    'tsx',
    'ts',
    'jsx',
    'js',
  ],
  compress: true,
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  outputFileTracingRoot: path.join(process.cwd(), '..'),
  // The PDF route reads the static export at run time, so serverless bundles must carry it.
  outputFileTracingIncludes: { '/api/resume/pdf': ['./public/cv/*.pdf'] },
  productionBrowserSourceMaps: false,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  images: {
    // Vercel Services do not route /_next/image to the optimiser (it returns 404), so serve the webp files as they are.
    unoptimized: Boolean(process.env.VERCEL),
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'raw.githubusercontent.com' },
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: 'opengraph.githubassets.com' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Plant pictures change rarely; a day fresh, then refreshed in the background.
      {
        source: '/garden/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/cv', destination: '/resume', permanent: true },
      { source: '/projects', destination: '/work', permanent: true },
      { source: '/work/signal-portfolio', destination: '/work/personal-portfolio', permanent: true },
      // Owner-only tools since moving into the dashboard.
      { source: '/github', destination: '/dashboard?tab=github', permanent: false },
      { source: '/career-lab', destination: '/dashboard?tab=career', permanent: false },
    ];
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false };
    }
    return config;
  },
};

export default nextConfig;
