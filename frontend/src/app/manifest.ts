import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vy Nguyễn Minh Khang — Portfolio',
    short_name: 'Portfolio',
    description: 'Portfolio and resume of Vy Nguyễn Minh Khang, backend and fullstack developer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#e9f1ea',
    theme_color: '#e9f1ea',
    orientation: 'portrait-primary',
    categories: ['portfolio', 'productivity', 'developer tools'],
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
