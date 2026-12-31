/** Photos de l'assemblée. Chaque photo existe en 480 et 960 px de large dans public/site/photos. */
export const photos = {
  temple: { width: 960, height: 720 },
  culte: { width: 960, height: 720 },
  estrade: { width: 960, height: 540 },
  bapteme: { width: 567, height: 1008 },
  familles: { width: 960, height: 540 },
  musicien: { width: 876, height: 1080 },
  facade: { width: 960, height: 713 },
  ceremonie: { width: 960, height: 720 },
  'priere-enfants': { width: 960, height: 720 },
} as const;

export type PhotoName = keyof typeof photos;

/** Adresses déjà encodées : Next.js ne trouve pas un fichier dont l'adresse contient un « & » tel quel. */
export const documents = {
  upciPolicyFr: '/documents/UPCI%20Cameroon%20Platform%20policy_French.docx',
  handoutFrEn: '/documents/YDE%20CHURCH%20ADVERT%20HANDOUT_FR%26ENG_Church.docx',
} as const;
