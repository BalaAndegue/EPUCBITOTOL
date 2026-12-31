'use server';

import { createHash, timingSafeEqual } from 'crypto';
import { cookies, headers } from 'next/headers';
import { SignJWT } from 'jose/jwt/sign';
import { getJwtSecretKey } from '@/lib/jwt';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { SESSION_COOKIE } from '@/lib/require-admin';

const SESSION_DAYS = 10;

type LoginResult = { ok: true } | { ok: false; error: string };

const digest = (value: string) => createHash('sha256').update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

/** En production, aucun identifiant par défaut : sans réglage, la connexion est refusée. */
function getCredentials(): { username: string; password: string } | null {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (username && password) return { username, password };
  return process.env.NODE_ENV === 'production' ? null : { username: 'admin', password: 'epuc2026' };
}

export async function login(data: FormData): Promise<LoginResult> {
  const ip = clientIp(headers().get('x-forwarded-for'));
  if (!rateLimit(`login:${ip}`, 10, 15 * 60 * 1000).ok) {
    return { ok: false, error: 'Trop de tentatives. Réessayez dans un quart d’heure.' };
  }

  const expected = getCredentials();
  let secret: Uint8Array;
  try {
    if (!expected) throw new Error('ADMIN_USERNAME ou ADMIN_PASSWORD manquant');
    secret = getJwtSecretKey();
  } catch (error) {
    console.error('Connexion impossible', error);
    return {
      ok: false,
      error: 'L’administration n’est pas configurée. Renseignez ADMIN_USERNAME, ADMIN_PASSWORD et JWT_SECRET sur l’hébergeur.',
    };
  }

  const username = same(String(data.get('username') ?? ''), expected!.username);
  const password = same(String(data.get('password') ?? ''), expected!.password);
  if (!username || !password) return { ok: false, error: 'Identifiant ou mot de passe incorrect.' };

  const token = await new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret);

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    sameSite: 'lax',
    path: '/',
  });
  return { ok: true };
}

export async function logout(): Promise<void> {
  cookies().delete(SESSION_COOKIE);
}
