import 'server-only';
import { isMailConfigured } from '@/lib/mailer';
import { getDonationMethods } from '@/lib/site-config';

export type StatusItem = { name: string; ok: boolean; detail: string };

/** Réglages à vérifier par l'administration. Aucune valeur secrète n'est renvoyée. */
export function getSiteStatus(): StatusItem[] {
  const donations = getDonationMethods().length;
  const sample = process.env.ADMIN_PASSWORD === 'epuc2026' || !process.env.ADMIN_PASSWORD;

  return [
    isMailConfigured()
      ? { name: 'Emails', ok: true, detail: 'Le formulaire de contact et le verset par email peuvent partir.' }
      : {
          name: 'Emails',
          ok: false,
          detail:
            'Aucun compte d’envoi. Le formulaire de contact propose WhatsApp à la place, et le verset ne peut pas être envoyé. Variables : SMTP_USER et SMTP_PASS.',
        },
    donations > 0
      ? { name: 'Dons', ok: true, detail: `${donations} moyen(s) de don affiché(s) sur la page Faire un don.` }
      : {
          name: 'Dons',
          ok: false,
          detail:
            'Aucun numéro renseigné. La page invite à demander les coordonnées à l’église. Variables : DONATION_MTN_NUMBER, DONATION_ORANGE_NUMBER, DONATION_BANK_ACCOUNT.',
        },
    sample
      ? {
          name: 'Mot de passe',
          ok: false,
          detail: 'C’est encore le mot de passe d’exemple, visible dans l’historique du code. Changez ADMIN_PASSWORD.',
        }
      : { name: 'Mot de passe', ok: true, detail: 'Un mot de passe propre au site est en place.' },
    process.env.NEXT_PUBLIC_SITE_URL
      ? { name: 'Adresse du site', ok: true, detail: process.env.NEXT_PUBLIC_SITE_URL }
      : {
          name: 'Adresse du site',
          ok: false,
          detail:
            'Non renseignée : les liens des emails et du plan du site utilisent l’adresse par défaut de l’hébergeur. Variable : NEXT_PUBLIC_SITE_URL.',
        },
  ];
}
