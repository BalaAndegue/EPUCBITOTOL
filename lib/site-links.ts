/** Numéro officiel ÉPUC Nkoabang (appels & messages directs). */
export const CHURCH_WHATSAPP_MSISDN = '237678346011';

/** Groupe « UPCI - EPUC Yaoundé » — [invitation WhatsApp](https://chat.whatsapp.com/DfXSfegOirRJ1L4e4wgA0e) */
export const WHATSAPP_GROUP_INVITE =
  'https://chat.whatsapp.com/DfXSfegOirRJ1L4e4wgA0e';

/** Rejoindre le groupe WhatsApp de l’assemblée. */
export function getWhatsAppGroupHref(_prefill?: string): string {
  const fromEnv = process.env.NEXT_PUBLIC_WHATSAPP_GROUP_LINK?.trim();
  if (fromEnv && fromEnv !== '#') return fromEnv;
  return WHATSAPP_GROUP_INVITE;
}

/** Message privé au numéro paroissial (optionnel texte prérempli). */
export function getWhatsAppDirectHref(prefill?: string): string {
  const base = `https://wa.me/${CHURCH_WHATSAPP_MSISDN}`;
  if (!prefill) return base;
  return `${base}?text=${encodeURIComponent(prefill)}`;
}
