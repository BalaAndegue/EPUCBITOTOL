/* eslint-disable @next/next/no-img-element */
import { useTranslations } from 'next-intl';
import { photos, type PhotoName } from '@/lib/site-images';

type Props = {
  name: PhotoName;
  /** Largeur affichée, au format de l'attribut HTML « sizes ». */
  sizes: string;
  /** Point à garder visible quand la photo est recadrée. */
  focus?: string;
  eager?: boolean;
  className?: string;
};

export default function Photo({ name, sizes, focus, eager = false, className }: Props) {
  const t = useTranslations('Photos');
  const { width, height } = photos[name];

  return (
    <img
      src={`/site/photos/${name}-960.webp`}
      srcSet={`/site/photos/${name}-480.webp 480w, /site/photos/${name}-960.webp ${width}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={t(name)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      style={focus ? { objectPosition: focus } : undefined}
    />
  );
}
