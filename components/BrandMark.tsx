/* eslint-disable @next/next/no-img-element */
const marks = {
  facebook: 'facebook.svg',
  instagram: 'instagram.svg',
  youtube: 'youtube.svg',
  whatsapp: 'whatsapp.svg',
  momo: 'mtn-momo.webp',
  orangeMoney: 'orange-money.webp',
  googleMaps: 'google-maps.svg',
  bibleGateway: 'biblegateway.webp',
  bibleHub: 'biblehub.webp',
  youversion: 'youversion.webp',
  oliveTree: 'olivetree.webp',
} as const;

export type BrandId = keyof typeof marks;

/** Logo officiel d'un service. Toujours accompagné de son nom en texte. */
export default function BrandMark({ brand, size = 20, className = '' }: { brand: BrandId; size?: number; className?: string }) {
  return <img src={`/icons/brands/${marks[brand]}`} alt="" width={size} height={size} className={`shrink-0 object-contain ${className}`} />;
}

/** Logo du site où mène une vidéo, null si ce n'est ni YouTube ni Facebook. */
export function videoBrand(url: string): BrandId | null {
  if (/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(url)) return 'youtube';
  return /^https?:\/\/([\w-]+\.)*(facebook\.com|fb\.watch)\//i.test(url) ? 'facebook' : null;
}
