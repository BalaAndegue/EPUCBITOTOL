import 'server-only';
import { randomBytes } from 'crypto';
import { getSiteUrl } from '@/lib/site-url';

/**
 * Dons par MTN Mobile Money et Orange Money, encaissés par Fapshi (https://docs.fapshi.com).
 * Le donateur paie sur la page de Fapshi et l'église suit les dons dans son compte Fapshi :
 * le site n'enregistre rien.
 */
const LIVE_URL = 'https://live.fapshi.com';

function settings() {
  const user = process.env.FAPSHI_API_USER?.trim();
  const key = process.env.FAPSHI_API_KEY?.trim();
  if (!user || !key) return null;
  return { user, key, url: (process.env.FAPSHI_URL?.trim() || LIVE_URL).replace(/\/+$/, '') };
}

/** off : clés absentes. test : adresse d'essai, aucun argent réel. */
export function paymentMode(): 'off' | 'test' | 'live' {
  const config = settings();
  if (!config) return 'off';
  return config.url === LIVE_URL ? 'live' : 'test';
}

async function call(path: string, body?: object): Promise<any> {
  const config = settings();
  if (!config) throw new Error('Clés Fapshi absentes');

  const response = await fetch(config.url + path, {
    method: body ? 'POST' : 'GET',
    headers: { apiuser: config.user, apikey: config.key, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (response.status === 404) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Fapshi a répondu ${response.status} : ${data?.message ?? 'réponse illisible'}`);
  return data;
}

type NewDonation = { amount: number; note: string; locale: string };

/** Ouvre un paiement et renvoie l'adresse de la page où le donateur le termine. */
export async function createDonation({ amount, note, locale }: NewDonation): Promise<string> {
  // Cette suite aléatoire sert d'adresse à la page de suivi : elle ne doit pas pouvoir être devinée.
  const ref = randomBytes(16).toString('hex');
  const payment = await call('/initiate-pay', {
    amount,
    userId: ref,
    externalId: ref,
    redirectUrl: `${getSiteUrl()}/${locale}/donate/${ref}`,
    message: note || 'Don à l’ÉPUC Nkoabang',
  });
  if (!/^https:\/\//.test(payment?.link)) throw new Error('Fapshi n’a pas renvoyé de page de paiement');
  return payment.link;
}

export type DonationState = 'received' | 'pending' | 'created' | 'failed';
export type Donation = { state: DonationState; amount: number; id: string };

const states: Record<string, DonationState> = {
  SUCCESSFUL: 'received',
  PENDING: 'pending',
  CREATED: 'created',
  FAILED: 'failed',
  EXPIRED: 'failed',
};

export const isDonationRef = (ref: string) => /^[0-9a-f]{32}$/.test(ref);

/** null : aucun paiement ne porte cette référence. Une exception : Fapshi ne répond pas. */
export async function findDonation(ref: string): Promise<Donation | null> {
  const list = await call(`/transaction/${ref}`);
  const listed = Array.isArray(list) ? list.find((item) => item?.externalId === ref) : null;
  if (!listed) return null;

  // Tant que le paiement n'est pas terminé, l'état le plus frais vient de sa propre adresse.
  const settled = ['received', 'failed'].includes(states[listed.status]);
  const latest = settled ? listed : (await call(`/payment-status/${listed.transId}`).catch(() => null)) ?? listed;

  return { state: states[latest.status] ?? 'pending', amount: Number(listed.amount), id: String(listed.transId) };
}
