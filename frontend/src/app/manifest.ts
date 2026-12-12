import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SIGNAL — Portfolio & Career Intelligence',
    short_name: 'SIGNAL',
    description:
      'Portfolio, ATS-friendly resume and GitHub career intelligence for a fullstack software engineer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#05080c',
    theme_color: '#05080c',
    orientation: 'portrait-primary',
    categories: ['portfolio', 'productivity', 'developer tools'],
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
