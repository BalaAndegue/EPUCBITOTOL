/**
 * Images du site — source unique, priorité aux photos WhatsApp (public/site/whatsapp/).
 */

export const whatsappGallery = [
  '/site/whatsapp/wa-hero-primary.jpeg',
  '/site/whatsapp/wa-01.jpeg',
  '/site/whatsapp/wa-02.jpeg',
  '/site/whatsapp/wa-03.jpeg',
  '/site/whatsapp/wa-04.jpeg',
  '/site/whatsapp/wa-05.jpeg',
  '/site/whatsapp/wa-06.jpeg',
  '/site/whatsapp/wa-07.jpeg',
  '/site/whatsapp/wa-08.jpeg',
  '/site/whatsapp/wa-09.jpeg',
  '/site/whatsapp/wa-10.jpeg',
] as const;

export const siteImages = {
  waHero: whatsappGallery[0],
  wa01: whatsappGallery[1],
  wa02: whatsappGallery[2],
  wa03: whatsappGallery[3],
  wa04: whatsappGallery[4],
  wa05: whatsappGallery[5],
  wa06: whatsappGallery[6],
  wa07: whatsappGallery[7],
  wa08: whatsappGallery[8],
  wa09: whatsappGallery[9],
  wa10: whatsappGallery[10],

  /** @deprecated alias — préférer waHero */
  ydeWhatsApp: whatsappGallery[0],
  communityUpload1: '/site/upload-community-1.jpeg',
  /** alias wa02 */
  communityUpload2: whatsappGallery[2],

  handoutFlyer: '/site/handout-flyer.png',
  upciPolicyCover: '/site/upci-policy-cover.jpeg',

  cover: '/church-cover.webp',
  interior: '/church-interior.jpg',
  one: '/church-1.webp',
  two: '/church-2.webp',
  three: '/church-3.webp',
  photo1: '/epuc-church-1.jpg',
  photo2: '/epuc-church-2.jpg',
  photo3: '/epuc-church-3.jpg',
  logo: '/yaounde-church-logo.png',
  epuLogo: '/epu-logo.png',
} as const;

export const documents = {
  upciPolicyFr: '/documents/UPCI Cameroon Platform policy_French.docx',
  handoutFrEn: '/documents/YDE CHURCH ADVERT HANDOUT_FR&ENG_Church.docx',
} as const;

/** Carrousel accueil — 4 photos WhatsApp distinctes */
export const homeHeroSlides = [
  siteImages.wa04,
  siteImages.wa01,
  siteImages.wa10,
  siteImages.wa06,
] as const;

/** Pool affichage (WhatsApp d’abord, puis flyers / archive) */
export const galleryPool = [
  ...whatsappGallery,
  siteImages.communityUpload1,
  siteImages.handoutFlyer,
  siteImages.upciPolicyCover,
  siteImages.cover,
] as const;

export function galleryAt(index: number): string {
  return galleryPool[index % galleryPool.length];
}

/** Paire leader / bâtiment distincte par identifiant (réseau EPUI). */
export function imagePairForKey(key: string): { leader: string; church: string } {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h + key.charCodeAt(i) * (i + 1)) % whatsappGallery.length;
  const leader = whatsappGallery[h];
  let church = whatsappGallery[(h + 5) % whatsappGallery.length];
  if (church === leader) church = whatsappGallery[(h + 1) % whatsappGallery.length];
  return { leader, church };
}
