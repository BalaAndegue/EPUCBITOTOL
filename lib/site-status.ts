import 'server-only';
import { isMailConfigured } from '@/lib/mailer';
import { paymentMode } from '@/lib/payments';

export type StatusItem = { name: string; ok: boolean; detail: string };

const donations: Record<ReturnType<typeof paymentMode>, StatusItem> = {
  live: {
    name: 'Dons',
    ok: true,
    detail: 'Les dons par MTN et Orange sont ouverts. Vous les retrouvez dans le compte Fapshi de l’église.',
  },
  test: {
    name: 'Dons',
    ok: false,
    detail: 'Mode essai : aucun argent n’est encaissé. Pour ouvrir les dons, mettez les clés réelles et retirez FAPSHI_URL.',
  },
  off: {
    name: 'Dons',
    ok: false,
    detail:
      'Le paiement par MTN et Orange n’est pas branché. La page invite à demander les coordonnées à l’église. Variables : FAPSHI_API_USER et FAPSHI_API_KEY.',
  },
};

/** Réglages à vérifier par l'administration. Aucune valeur secrète n'est renvoyée. */
export function getSiteStatus(): StatusItem[] {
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
    donations[paymentMode()],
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
