/** Coordonnées officielles, reprises du dépliant de l'église (public/documents). */
export const church = {
  phones: [
    { display: '+237 678 346 011', tel: '+237678346011' },
    { display: '+237 696 714 925', tel: '+237696714925' },
    { display: '+237 673 093 234', tel: '+237673093234' },
    { display: '+237 673 871 025', tel: '+237673871025' },
  ],
  emails: ['descieux758@gmail.com', 'ydeonenesspentecostals@gmail.com'],
  poBox: '14751',
  nationalPoBox: '411',
  registration: '00382/L/CF/MINADT/DAP/SAC',
  // Centré sur le quartier Bitotol. Pour un repère exact, remplacer par la position GPS du temple.
  mapUrl: 'https://www.google.com/maps/@?api=1&map_action=map&center=3.846%2C11.572&zoom=16',
  mapEmbed: 'https://maps.google.com/maps?ll=3.846,11.572&z=15&output=embed',
} as const;

/** Une page sans adresse (null) n'apparaît pas sur le site. */
export const socialPages: { name: string; url: string | null }[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/theonenesspentecostalsofyaounde' },
  { name: 'YouTube', url: null },
  { name: 'Instagram', url: null },
];

export type DonationMethod = {
  id: 'mtn' | 'orange' | 'bank';
  number: string;
  holder: string | null;
  extra: string | null;
};

/**
 * Moyens de don, lus dans les variables d'environnement (voir .env.example).
 * Un moyen sans numéro n'est pas affiché : mieux vaut rien qu'un mauvais compte.
 */
export function getDonationMethods(): DonationMethod[] {
  const read = (name: string) => process.env[name]?.trim() || null;
  const methods: (Omit<DonationMethod, 'number'> & { number: string | null })[] = [
    { id: 'mtn', number: read('DONATION_MTN_NUMBER'), holder: read('DONATION_MTN_NAME'), extra: null },
    { id: 'orange', number: read('DONATION_ORANGE_NUMBER'), holder: read('DONATION_ORANGE_NAME'), extra: null },
    {
      id: 'bank',
      number: read('DONATION_BANK_ACCOUNT'),
      holder: read('DONATION_BANK_HOLDER'),
      extra: read('DONATION_BANK_NAME'),
    },
  ];
  return methods.filter((m): m is DonationMethod => m.number !== null);
}
