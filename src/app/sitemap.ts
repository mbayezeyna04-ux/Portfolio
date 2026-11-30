import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const pages = ['', '/realisations', '/a-propos', '/contact', '/mentions-legales'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.7 })),
    ...projects.map((p) => ({ url: `${SITE_URL}/realisations/${p.slug}`, changeFrequency: 'yearly' as const, priority: 0.6 })),
  ];
}
