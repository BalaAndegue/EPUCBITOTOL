/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import type { AlbumItem } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { mediaCount } from '@/lib/files';
import { pick } from '@/lib/i18n-pick';
import { slugFor } from '@/lib/slug';

type Props = { album: AlbumItem; sizes: string; heading?: 'h2' | 'h3'; className?: string };

/** Une activité résumée par sa photo de couverture. */
export default function AlbumCard({ album, sizes, heading: Heading = 'h3', className = 'aspect-[4/3]' }: Props) {
  const t = useTranslations('Activities');
  const locale = useLocale();
  const [cover] = album.files;
  const picture = cover && (cover.previewUrl ?? (cover.kind === 'image' ? cover.url : null));

  return (
    <Link href={`/${locale}/activities/${slugFor(album)}`} className="group block">
      <span className={`block overflow-hidden rounded-lg bg-brand-soft ${className}`} style={cover?.tone ? { background: cover.tone } : undefined}>
        {picture && (
          <img
            src={picture}
            srcSet={cover.kind === 'image' && cover.previewUrl && cover.width ? `${cover.previewUrl} 720w, ${cover.url} ${cover.width}w` : undefined}
            sizes={sizes}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            style={{ objectPosition: '50% 32%' }}
          />
        )}
      </span>
      <Heading className="mt-3 group-hover:text-brand group-hover:underline">{pick(album.title, album.title_en, locale)}</Heading>
      <span className="text-ink-soft">
        {album.date && `${formatDate(album.date, locale)}, `}
        {t('count', mediaCount(album.count, album.videos))}
      </span>
    </Link>
  );
}
