import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import AlbumCard from '@/components/AlbumCard';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import Gallery from '@/components/Gallery';
import { getAlbum, getAlbums } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { mediaCount } from '@/lib/files';
import { pick } from '@/lib/i18n-pick';
import { contentMetadata } from '@/lib/seo';
import { getWhatsAppShareHref } from '@/lib/site-links';
import { getSiteUrl } from '@/lib/site-url';
import { idFromSlug, slugFor } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const album = (await getAlbum(idFromSlug(slug)))?.album;
  if (!album) return {};
  const [cover] = album.files;
  return contentMetadata(locale, 'activities', `/activities/${slugFor(album)}`, {
    title: pick(album.title, album.title_en, locale),
    description: pick(album.description, album.description_en, locale),
    image: cover ? cover.previewUrl ?? cover.url : null,
  });
}

export default async function AlbumPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Activities'), getTranslations('Common')]);
  const [found, albums] = await Promise.all([getAlbum(idFromSlug(slug)), getAlbums()]);
  if (found === null) return <p className="container-page section text-lg">{common('unavailable')}</p>;

  const { album } = found;
  if (!album) notFound();
  if (slug !== slugFor(album)) permanentRedirect(`/${locale}/activities/${slugFor(album)}`);

  const title = pick(album.title, album.title_en, locale);
  const description = pick(album.description, album.description_en, locale);
  const others = (albums ?? []).filter(({ id, files }) => id !== album.id && files.length > 0).slice(0, 3);

  return (
    <ClientMessages namespaces={['Gallery']}>
      <article className="container-page pb-16 pt-8 sm:pb-20 sm:pt-10">
        <p>
          <Link href={`/${locale}/activities`} className="link">
            {t('back')}
          </Link>
        </p>
        <h1 className="mt-5">{title}</h1>
        <p className="mt-2 text-lg text-ink-soft">
          {album.date && `${formatDate(album.date, locale)}, `}
          {album.files.length > 0 && t('count', mediaCount(album.files.length, album.files.filter(({ kind }) => kind === 'video').length))}
        </p>
        {description && <p className="mt-5 max-w-[68ch] whitespace-pre-line text-lg">{description}</p>}

        <div className="mt-8">
          {album.files.length > 0 ? (
            <Gallery files={album.files} title={title} layout="wall" eager />
          ) : (
            <p className="text-lg text-ink-soft">{t('album_empty')}</p>
          )}
        </div>

        <p className="mt-8">
          <a
            href={getWhatsAppShareHref(`${title}\n${getSiteUrl()}/${locale}/activities/${slugFor(album)}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <BrandMark brand="whatsapp" size={20} />
            {t('share')}
          </a>
        </p>
      </article>

      {others.length > 0 && (
        <section className="border-t border-line bg-paper">
          <div className="container-page section">
            <h2>{t('others_title')}</h2>
            <ul className={`mt-7 grid gap-8 sm:grid-cols-2 ${others.length > 2 ? 'lg:grid-cols-3' : ''}`}>
              {others.map((other) => (
                <li key={other.id}>
                  <AlbumCard album={other} sizes="(min-width: 640px) 46vw, calc(100vw - 2.5rem)" className={others.length > 2 ? 'aspect-[4/3]' : 'aspect-[3/2]'} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </ClientMessages>
  );
}
