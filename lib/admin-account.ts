import 'server-only';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { getSetting, saveSetting } from '@/lib/settings';

/**
 * Compte d'administration : celui choisi dans les réglages, sinon ADMIN_USERNAME et ADMIN_PASSWORD.
 * Mot de passe oublié : supprimer la ligne « admin » de la table Setting rétablit celui des variables.
 */
const digest = (value: string) => createHash('sha256').update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const hashOf = (password: string, salt: string) => scryptSync(password.normalize('NFC'), salt, 32).toString('base64url');

type Check = { ok: true; version: string } | { ok: false; reason: 'wrong' | 'not_configured' };

/** La version change avec le mot de passe : les sessions ouvertes avec l'ancien sont refusées. */
const versionOf = (hash: string) => hash.slice(0, 12);

export async function currentVersion(): Promise<string> {
  const saved = await getSetting('admin');
  return saved ? versionOf(saved.hash) : 'env';
}

export async function checkCredentials(username: string, password: string): Promise<Check> {
  const saved = await getSetting('admin');
  if (saved) {
    const right = same(hashOf(password, saved.salt), saved.hash);
    return same(username, saved.username) && right ? { ok: true, version: versionOf(saved.hash) } : { ok: false, reason: 'wrong' };
  }

  // Aucun identifiant par défaut, même en local : le site y modifie la vraie base.
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) return { ok: false, reason: 'not_configured' };
  const right = same(password, ADMIN_PASSWORD);
  return same(username, ADMIN_USERNAME) && right ? { ok: true, version: 'env' } : { ok: false, reason: 'wrong' };
}

export async function saveCredentials(username: string, password: string): Promise<string> {
  const salt = randomBytes(16).toString('base64url');
  const hash = hashOf(password, salt);
  await saveSetting('admin', { username, salt, hash });
  return versionOf(hash);
}

export async function currentUsername(): Promise<string> {
  return (await getSetting('admin'))?.username ?? process.env.ADMIN_USERNAME ?? '';
}
