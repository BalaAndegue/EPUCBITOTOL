import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { isLocale, locales } from '@/lib/locales';

/** Titre, description et aperçu de partage d'une page (textes dans messages/*.json, « Meta »). */
export async function pageMetadata(locale: string, page: string, path: string): Promise<Metadata> {
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Meta' });
  const title = t(`${page}_title` as any);
  const metadata = describe(locale, path, { title, description: t(`${page}_desc` as any) });
  return page === 'home' ? { ...metadata, title: { absolute: title } } : metadata;
}

type Content = { title: string; description?: string; image?: string | null };

/** Même chose pour une activité ou une leçon, avec sa propre photo. Sans texte, elle prend la description de sa rubrique. */
export async function contentMetadata(locale: string, section: 'activities' | 'lessons', path: string, content: Content): Promise<Metadata> {
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Meta' });
  return describe(locale, path, { ...content, description: content.description || t(`${section}_desc`) });
}

function describe(locale: string, path: string, { title, description, image }: Content): Metadata {
  return {
    title,
    description: description || undefined,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: {
      title,
      description: description || undefined,
      url: `/${locale}${path}`,
      siteName: 'ÉPUC Nkoabang',
      locale: locale === 'en' ? 'en_GB' : 'fr_FR',
      type: 'website',
      images: image
        ? [{ url: image, alt: title }]
        : [{ url: '/site/whatsapp/wa-04.jpeg', width: 1080, height: 810, alt: 'L’assemblée devant le temple de Nkoabang' }],
    },
  };
}
