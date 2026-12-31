import 'server-only';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'crypto';
import { getJwtSecretKey } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';

/** Réglages faits dans l'administration. Ils sont chiffrés : une copie de la base ne suffit pas à les lire. */
export type Settings = {
  mail: { host: string; port: number; user: string; pass: string; to: string };
  admin: { username: string; salt: string; hash: string };
};

const key = () => Buffer.from(hkdfSync('sha256', getJwtSecretKey(), '', 'reglages-du-site', 32));

function seal(value: object): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString('base64url')).join('.');
}

function open(sealed: string): unknown {
  const [iv, tag, data] = sealed.split('.').map((part) => Buffer.from(part, 'base64url'));
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8'));
}

/** null : jamais réglé, ou illisible parce que JWT_SECRET a changé. Une exception : base injoignable. */
export async function getSetting<K extends keyof Settings>(name: K): Promise<Settings[K] | null> {
  const row = await prisma.setting.findUnique({ where: { key: name } });
  if (!row) return null;
  try {
    return open(row.value) as Settings[K];
  } catch (error) {
    console.error(`Réglage illisible (${name})`, error);
    return null;
  }
}

export async function saveSetting<K extends keyof Settings>(name: K, value: Settings[K]): Promise<void> {
  const sealed = seal(value);
  await prisma.setting.upsert({ where: { key: name }, update: { value: sealed }, create: { key: name, value: sealed } });
}

export async function deleteSetting(name: keyof Settings): Promise<void> {
  await prisma.setting.deleteMany({ where: { key: name } });
}
