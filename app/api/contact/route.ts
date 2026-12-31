import { NextResponse, type NextRequest } from 'next/server';
import { contactEmail } from '@/lib/emails';
import { contactRecipient, createMailer, mailFrom } from '@/lib/mailer';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rate-limit';
import { isEmail } from '@/lib/validation';

export const maxDuration = 30;

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Transmet un message du site. 400 : champs à corriger, 429 : trop d'envois, 503 : envoi impossible. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254);
  const message = clean(body?.message, 5000);

  if (clean(body?.website, 10)) return NextResponse.json({ ok: true });
  if (!name || !message || (email && !isEmail(email))) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const limit = rateLimit(`contact:${clientIp(request.headers.get('x-forwarded-for'))}`, 5, 15 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

  const mailer = createMailer();
  if (!mailer) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  try {
    await mailer.sendMail({
      from: mailFrom(),
      to: contactRecipient(),
      replyTo: email || undefined,
      ...contactEmail({ name, email, message }),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Message de contact non envoyé', error);
    return NextResponse.json({ error: 'not_sent' }, { status: 503 });
  } finally {
    mailer.close();
  }
}
