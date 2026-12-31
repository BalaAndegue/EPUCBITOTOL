'use server';

import { cookies, headers } from 'next/headers';
import { SignJWT } from 'jose/jwt/sign';
import { checkCredentials, saveCredentials } from '@/lib/admin-account';
import { getJwtSecretKey } from '@/lib/jwt';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { isAdmin, SESSION_COOKIE } from '@/lib/require-admin';

const SESSION_DAYS = 10;

type Result = { ok: true } | { ok: false; error: string };

const limited = async () => !rateLimit(`login:${clientIp((await headers()).get('x-forwarded-for'))}`, 10, 15 * 60 * 1000).ok;
const TOO_MANY = 'Trop de tentatives. Réessayez dans un quart d’heure.';

async function openSession(version: string): Promise<void> {
  const token = await new SignJWT({ role: 'admin', version })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getJwtSecretKey());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    sameSite: 'lax',
    path: '/',
  });
}

export async function login(data: FormData): Promise<Result> {
  if (await limited()) return { ok: false, error: TOO_MANY };

  try {
    const check = await checkCredentials(String(data.get('username') ?? '').trim(), String(data.get('password') ?? ''));
    if (check.ok) {
      await openSession(check.version);
      return { ok: true };
    }
    if (check.reason === 'wrong') return { ok: false, error: 'Identifiant ou mot de passe incorrect.' };
    return {
      ok: false,
      error: 'L’administration n’est pas configurée. Renseignez ADMIN_USERNAME, ADMIN_PASSWORD et JWT_SECRET, puis relancez le site.',
    };
  } catch (error) {
    console.error('Connexion impossible', error);
    return { ok: false, error: 'Le site ne parvient pas à vérifier vos identifiants. Réessayez dans quelques minutes.' };
  }
}

export async function logout(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Remplace l'identifiant et le mot de passe. Les autres appareils connectés doivent se reconnecter. */
export async function changePassword(data: FormData): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous.' };
  if (await limited()) return { ok: false, error: TOO_MANY };

  const current = { username: String(data.get('current_username') ?? ''), password: String(data.get('current') ?? '') };
  const username = String(data.get('username') ?? '').trim();
  const password = String(data.get('password') ?? '');
  if (!/^[\w.@-]{3,60}$/.test(username)) {
    return { ok: false, error: 'L’identifiant doit compter au moins 3 caractères : lettres sans accent, chiffres, point ou tiret.' };
  }
  if (password.length < 10) return { ok: false, error: 'Choisissez un mot de passe d’au moins 10 caractères.' };
  if (password !== String(data.get('repeat') ?? '')) return { ok: false, error: 'Les deux mots de passe ne sont pas identiques.' };

  try {
    if (!(await checkCredentials(current.username, current.password)).ok) {
      return { ok: false, error: 'Le mot de passe actuel n’est pas le bon.' };
    }
    await openSession(await saveCredentials(username, password));
    return { ok: true };
  } catch (error) {
    console.error('Mot de passe non changé', error);
    return { ok: false, error: 'Le changement n’a pas été enregistré. Réessayez dans quelques minutes.' };
  }
}
