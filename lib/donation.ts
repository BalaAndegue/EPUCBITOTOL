/** Fapshi refuse moins de 100 FCFA. Au-dessus du maximum, mieux vaut appeler l'église. */
export const MIN_DONATION = 100;
export const MAX_DONATION = 500_000;
export const MAX_NOTE = 100;

export function isDonationAmount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= MIN_DONATION && (value as number) <= MAX_DONATION;
}

/** Lit « 5000 », « 5 000 », « 5.000 » ou « 5000 FCFA ». null si le montant n'est pas utilisable. */
export function parseAmount(text: string): number | null {
  const digits = text.trim().replace(/\s*(fcfa|xaf|f)\.?$/i, '');
  if (!/^(\d+|\d{1,3}([\s.,]\d{3})+)$/.test(digits)) return null;
  const amount = Number(digits.replace(/\D/g, ''));
  return isDonationAmount(amount) ? amount : null;
}

export function formatAmount(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
    style: 'currency',
    currency: 'XAF',
    maximumFractionDigits: 0,
  }).format(amount);
}
