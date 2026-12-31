'use server';

import { ZodError } from 'zod';
import type { ActionResult } from '@/app/actions/admin';
import { testEmail } from '@/lib/emails';
import { createMailer, mailFrom, type MailAccount } from '@/lib/mailer';
import { isAdmin } from '@/lib/require-admin';
import { deleteSetting, getSetting, saveSetting } from '@/lib/settings';
import { mailInput } from '@/lib/validation';

/** Explique un refus du serveur d'emails à quelqu'un qui n'est pas du métier. */
function explain(error: unknown, account: MailAccount): string {
  const { code, responseCode } = error as { code?: string; responseCode?: number };
  if (code === 'EAUTH' || responseCode === 535) {
    return account.host === 'smtp.gmail.com'
      ? 'Gmail refuse cette adresse ou ce mot de passe. Il faut le mot de passe d’application de 16 lettres, pas celui qui ouvre votre boîte.'
      : 'Le serveur refuse cet identifiant ou ce mot de passe.';
  }
  if (code === 'EENVELOPE') return 'Le serveur refuse l’une des deux adresses. Vérifiez-les.';
  if (code === 'EDNS' || code === 'ENOTFOUND') return `Le serveur « ${account.host} » n’existe pas. Vérifiez son nom.`;
  return 'Le serveur d’emails ne répond pas. Vérifiez son nom et son port, puis réessayez.';
}

/** Envoie un email d'essai, et n'enregistre le compte que s'il est parti. */
export async function saveMailAccount(values: Record<string, unknown>): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous.' };

  let account: MailAccount;
  try {
    const current = await getSetting('mail');
    // Champ laissé vide : le mot de passe déjà enregistré ne change pas.
    const pass = String(values.pass ?? '') || (current && current.user === values.user ? current.pass : '');
    account = mailInput.parse({ ...values, pass, to: String(values.to ?? '').trim() || values.user });
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, error: error.issues[0].message };
    console.error('Réglage illisible', error);
    return { ok: false, error: 'La base de données ne répond pas. Réessayez dans quelques minutes.' };
  }
  // Google affiche son mot de passe en quatre groupes de lettres séparés par des espaces.
  if (account.host === 'smtp.gmail.com') account.pass = account.pass.replace(/\s/g, '');

  const mailer = createMailer(account);
  try {
    await mailer.sendMail({ from: mailFrom(account), to: account.to, ...testEmail() });
  } catch (error) {
    console.error('Essai d’envoi refusé', (error as Error).message);
    return { ok: false, error: explain(error, account) };
  } finally {
    mailer.close();
  }

  try {
    await saveSetting('mail', account);
    return { ok: true };
  } catch (error) {
    console.error('Compte email non enregistré', error);
    return { ok: false, error: 'L’essai est parti, mais le réglage n’a pas été enregistré. Réessayez.' };
  }
}

export async function forgetMailAccount(): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous.' };
  try {
    await deleteSetting('mail');
    return { ok: true };
  } catch (error) {
    console.error('Compte email non retiré', error);
    return { ok: false, error: 'La base de données ne répond pas. Réessayez dans quelques minutes.' };
  }
}
