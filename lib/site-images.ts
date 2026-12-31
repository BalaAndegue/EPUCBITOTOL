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

export const documents = {
  upciPolicyFr: '/documents/UPCI Cameroon Platform policy_French.docx',
  handoutFrEn: '/documents/YDE CHURCH ADVERT HANDOUT_FR&ENG_Church.docx',
} as const;
