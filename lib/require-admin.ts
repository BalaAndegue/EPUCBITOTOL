import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { currentVersion } from '@/lib/admin-account';
import { verifySessionToken } from '@/lib/jwt';

export const SESSION_COOKIE = 'epuc_session';

/** Vrai si la session est valable et n'a pas été ouverte avec un ancien mot de passe. */
export const isAdmin = cache(async (): Promise<boolean> => {
  const version = await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!version) return false;
  try {
    return version === (await currentVersion());
  } catch (error) {
    console.error('Mot de passe non vérifié : base injoignable', error);
    return true;
  }
});
