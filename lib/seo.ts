import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { isLocale, locales } from '@/lib/locales';

/** Titre, description et aperçu de partage d'une page (textes dans messages/*.json, « Meta »). */
export async function pageMetadata(locale: string, page: string, path: string): Promise<Metadata> {
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Meta' });
  const title = t(`${page}_title` as any);
  const description = t(`${page}_desc` as any);

  return {
    title: page === 'home' ? { absolute: title } : title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      siteName: 'ÉPUC Nkoabang',
      locale: locale === 'en' ? 'en_GB' : 'fr_FR',
      type: 'website',
      images: [{ url: '/site/whatsapp/wa-04.jpeg', width: 1080, height: 810, alt: 'L’assemblée devant le temple de Nkoabang' }],
    },
  };
}
