import type { MetadataRoute } from 'next';
import { locales } from '@/lib/locales';
import { getSiteUrl } from '@/lib/site-url';

const pages = [
  '',
  '/about',
  '/activities',
  '/messages',
  '/announcements',
  '/bibles',
  '/community',
  '/network',
  '/contact',
  '/donate',
  '/marketplace',
  '/privacy',
  '/legal',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  return locales.flatMap((locale) => pages.map((page) => ({ url: `${siteUrl}/${locale}${page}` })));
}
