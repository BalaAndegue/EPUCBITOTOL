/* eslint-disable @next/next/no-img-element */
const marks = {
  facebook: '/icons/brands/facebook.svg',
  instagram: '/icons/brands/instagram.svg',
  youtube: '/icons/brands/youtube.svg',
  whatsapp: '/icons/brands/whatsapp.svg',
  mtn: '/icons/brands/mtn.svg',
  orange: '/icons/brands/orange.svg',
} as const;

export type BrandId = keyof typeof marks;

/** Logo d'un service. Toujours accompagné de son nom en texte. */
export default function BrandMark({ brand, size = 20, className = '' }: { brand: BrandId; size?: number; className?: string }) {
  return <img src={marks[brand]} alt="" width={size} height={size} className={`shrink-0 object-contain ${className}`} />;
}
