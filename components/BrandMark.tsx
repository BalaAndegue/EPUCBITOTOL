import Image from 'next/image';

export const BRAND_ICONS = {
  facebook: '/icons/brands/facebook.svg',
  instagram: '/icons/brands/instagram.svg',
  youtube: '/icons/brands/youtube.svg',
  whatsapp: '/icons/brands/whatsapp.svg',
  mtn: '/icons/brands/mtn.svg',
  orange: '/icons/brands/orange.svg',
  uba: '/icons/brands/uba.svg',
  youversion: '/icons/brands/youversion.png',
  biblegateway: '/icons/brands/biblegateway.png',
  olivetree: '/icons/brands/olivetree.png',
  laBibleNet: '/icons/brands/la-bible-net.png',
} as const;

export type BrandId = keyof typeof BRAND_ICONS;

type BrandMarkProps = {
  brand: BrandId;
  size?: number;
  className?: string;
};

export default function BrandMark({ brand, size = 20, className = '' }: BrandMarkProps) {
  const src = BRAND_ICONS[brand];

  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      className={`object-contain ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}
