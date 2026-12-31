import 'server-only';
import { getMailAccount } from '@/lib/mailer';
import { paymentMode } from '@/lib/payments';
import { isStorageReady } from '@/lib/storage';

export type StatusItem = { name: string; ok: boolean; detail: string; href?: string };

const donations: Record<ReturnType<typeof paymentMode>, Omit<StatusItem, 'name'>> = {
  live: { ok: true, detail: 'Les dons par MTN et Orange sont ouverts. Vous les retrouvez dans le compte Fapshi de l’église.' },
  test: { ok: false, detail: 'Mode essai : aucun argent n’est encaissé.' },
  off: {
    ok: false,
    detail: 'Il manque les clés du compte Fapshi de l’église. En attendant, la page Don invite à demander les numéros à l’église.',
  },
};

/** Ce qui fonctionne et ce qui reste à régler. Aucune valeur secrète n'est renvoyée. */
export async function getSiteStatus(): Promise<StatusItem[]> {
  const account = await getMailAccount();

  return [
    account
      ? { name: 'Emails', ok: true, detail: `Le site envoie ses emails avec ${account.user}. Les messages reçus vont à ${account.to}.` }
      : {
          name: 'Emails',
          ok: false,
          detail: 'Aucun compte d’envoi. Les messages des visiteurs arrivent quand même dans « Messages reçus ».',
          href: '/fr/admin/settings',
        },
    { name: 'Dons par mobile', ...donations[paymentMode()] },
    isStorageReady()
      ? { name: 'Photos et fichiers', ok: true, detail: 'Le stockage est prêt.' }
      : { name: 'Photos et fichiers', ok: false, detail: 'Le stockage n’est pas relié. Variables : STORAGE_ENDPOINT, STORAGE_KEY_ID et STORAGE_SECRET.' },
  ];
}
