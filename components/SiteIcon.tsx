import Image from 'next/image';

/** Pictogrammes fournis pour l’ÉPUC (remplace les icônes Lucide génériques). */
export const SITE_ICONS = {
  church: '/icons/ui/church.png',
  mapPin: '/icons/ui/map-pin.png',
  globalTime: '/icons/ui/global-time.png',
  phone: '/icons/ui/phone.png',
  email: '/icons/ui/email.png',
  books: '/icons/ui/books.png',
  bibleOpen: '/icons/ui/bible-open.png',
  transport: '/icons/ui/transport.png',
} as const;

export type SiteIconId = keyof typeof SITE_ICONS;

type SiteIconProps = {
  icon: SiteIconId;
  size?: number;
  className?: string;
};

export default function SiteIcon({ icon, size = 24, className = '' }: SiteIconProps) {
  return (
    <Image
      src={SITE_ICONS[icon]}
      alt=""
      width={size}
      height={size}
      className={`object-contain ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}
