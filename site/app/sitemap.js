import { canonicalUrl } from '@/lib/seo';

export default function sitemap() {
  const routes = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/downloads', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/install', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/features', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/guides', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/hardware', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/legal', changeFrequency: 'yearly', priority: 0.5 },
  ];

  const lastModified = new Date('2026-12-13T00:00:00.000Z');
  return routes.map((r) => ({
    url: canonicalUrl(r.path),
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
