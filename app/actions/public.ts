'use server';

import { headers } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { isEmail } from '@/lib/validation';
import { verifySubscriber } from '@/lib/unsubscribe';

const HOUR = 60 * 60 * 1000;

export type SubscribeError = 'invalid' | 'rate_limited' | 'server';
type Outcome<E extends string> = { ok: true } | { ok: false; error: E };

async function limited(action: string, limit: number): Promise<boolean> {
  const ip = clientIp((await headers()).get('x-forwarded-for'));
  return !rateLimit(`${action}:${ip}`, limit, HOUR).ok;
}

/** Champ invisible : seul un robot le remplit. On répond « ok » sans rien enregistrer. */
function isBot(data: FormData): boolean {
  return Boolean(data.get('website'));
}

export async function submitTestimonial(data: FormData): Promise<Outcome<'invalid' | 'rate_limited' | 'server'>> {
  if (isBot(data)) return { ok: true };

  const name = String(data.get('name') ?? '').trim().slice(0, 80);
  const content = String(data.get('message') ?? '').trim().slice(0, 2000);
  if (!name || !content) return { ok: false, error: 'invalid' };
  if (await limited('testimonial', 5)) return { ok: false, error: 'rate_limited' };

  try {
    await prisma.testimonial.create({ data: { name, content, isApproved: false } });
    return { ok: true };
  } catch (error) {
    console.error('Témoignage non enregistré', error);
    return { ok: false, error: 'server' };
  }
}

export async function subscribeNewsletter(data: FormData): Promise<Outcome<SubscribeError>> {
  if (isBot(data)) return { ok: true };

  const email = String(data.get('email') ?? '').trim().toLowerCase();
  if (!isEmail(email)) return { ok: false, error: 'invalid' };
  if (await limited('newsletter', 10)) return { ok: false, error: 'rate_limited' };

  try {
    // Une adresse déjà inscrite donne la même réponse : on ne révèle pas qui est abonné.
    await prisma.subscriber.upsert({ where: { email }, update: {}, create: { email } });
    return { ok: true };
  } catch (error) {
    console.error('Inscription non enregistrée', error);
    return { ok: false, error: 'server' };
  }
}

export async function unsubscribe(id: string, signature: string): Promise<Outcome<'invalid' | 'server'>> {
  if (!verifySubscriber(id, signature)) return { ok: false, error: 'invalid' };
  try {
    await prisma.subscriber.deleteMany({ where: { id } });
    return { ok: true };
  } catch (error) {
    console.error('Désabonnement non enregistré', error);
    return { ok: false, error: 'server' };
  }
}
