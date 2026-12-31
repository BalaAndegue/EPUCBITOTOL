import 'server-only';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/jwt';

export const SESSION_COOKIE = 'epuc_session';

export function isAdmin(): Promise<boolean> {
  return verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error('Unauthorized');
}
