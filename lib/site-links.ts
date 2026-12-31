/** Numéro WhatsApp de l'église, sans le « + ». */
export const CHURCH_WHATSAPP_MSISDN = '237678346011';

/** Invitation au groupe « UPCI - EPUC Yaoundé », remplaçable par NEXT_PUBLIC_WHATSAPP_GROUP_LINK. */
const WHATSAPP_GROUP_INVITE = 'https://chat.whatsapp.com/DfXSfegOirRJ1L4e4wgA0e';

export function getWhatsAppGroupHref(): string {
  const configured = process.env.NEXT_PUBLIC_WHATSAPP_GROUP_LINK?.trim();
  return configured && configured !== '#' ? configured : WHATSAPP_GROUP_INVITE;
}

export function getWhatsAppDirectHref(text?: string): string {
  const base = `https://wa.me/${CHURCH_WHATSAPP_MSISDN}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function getWhatsAppShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
