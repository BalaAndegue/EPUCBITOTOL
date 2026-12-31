import { NextResponse, type NextRequest } from 'next/server';
import { isDonationAmount, MAX_NOTE } from '@/lib/donation';
import { defaultLocale, isLocale } from '@/lib/locales';
import { createDonation } from '@/lib/payments';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rate-limit';

export const maxDuration = 30;

/** Ouvre un paiement et renvoie son adresse. 400 : montant refusé, 429 : trop de demandes, 503 : service indisponible. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!isDonationAmount(body?.amount)) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  // Limite large : le dimanche, toute l'assemblée peut donner depuis la même connexion.
  const limit = rateLimit(`don:${clientIp(request.headers.get('x-forwarded-for'))}`, 80, 10 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

  try {
    const url = await createDonation({
      amount: body.amount,
      note: typeof body.note === 'string' ? body.note.replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE) : '',
      locale: isLocale(body.locale) ? body.locale : defaultLocale,
    });
    return NextResponse.json({ url });
  } catch (error) {
    console.error('Paiement non ouvert', error);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
