import { NextResponse, type NextRequest } from 'next/server';
import { contactEmail } from '@/lib/emails';
import { createMailer, getMailAccount, mailFrom } from '@/lib/mailer';
import { prisma } from '@/lib/prisma';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rate-limit';
import { isEmail } from '@/lib/validation';

export const maxDuration = 30;

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Durée de conservation annoncée dans la page Confidentialité. */
const ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

/**
 * Garde le message pour l'administration, puis prévient l'église par email si un compte est réglé.
 * 400 : champs à corriger, 429 : trop d'envois, 503 : ni enregistré ni envoyé.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254);
  const message = clean(body?.message, 5000);

  if (clean(body?.website, 10)) return NextResponse.json({ ok: true });
  if (!name || !message || (email && !isEmail(email))) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const limit = rateLimit(`contact:${clientIp(request.headers.get('x-forwarded-for'))}`, 5, 15 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

  const [saved, sent] = await Promise.all([
    prisma.message
      .create({ data: { name, email: email || null, message } })
      .then(() => prisma.message.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - ONE_YEAR) } } }))
      .then(() => true)
      .catch((error) => {
        console.error('Message de contact non enregistré', error);
        return false;
      }),
    notify({ name, email, message }).catch((error) => {
      console.error('Message de contact non envoyé', error);
      return false;
    }),
  ]);
  return saved || sent ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_sent' }, { status: 503 });
}

async function notify(content: { name: string; email: string; message: string }): Promise<boolean> {
  const account = await getMailAccount();
  if (!account) return false;
  const mailer = createMailer(account);
  try {
    await mailer.sendMail({
      from: mailFrom(account),
      to: account.to,
      replyTo: content.email || undefined,
      ...contactEmail(content),
    });
    return true;
  } finally {
    mailer.close();
  }
}
