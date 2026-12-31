import type { MetadataRoute } from 'next';
import { getAlbums, getLessons } from '@/lib/content';
import { locales } from '@/lib/locales';
import { getSiteUrl } from '@/lib/site-url';
import { slugFor } from '@/lib/slug';

export const dynamic = 'force-dynamic';

const pages = [
  '',
  '/activities',
  '/sunday-school',
  '/messages',
  '/announcements',
  '/bibles',
  '/about',
  '/community',
  '/network',
  '/contact',
  '/donate',
  '/marketplace',
  '/privacy',
  '/legal',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [albums, lessons] = await Promise.all([getAlbums(), getLessons()]);
  const all = [
    ...pages,
    ...(albums ?? []).map((album) => `/activities/${slugFor(album)}`),
    ...(lessons ?? []).map((lesson) => `/sunday-school/${slugFor(lesson)}`),
  ];
  return locales.flatMap((locale) => all.map((page) => ({ url: `${siteUrl}/${locale}${page}` })));
}
