import { createHash, timingSafeEqual } from 'crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { formatDate } from '@/lib/dates';
import { verseEmail } from '@/lib/emails';
import { createMailer, getMailAccount, mailFrom } from '@/lib/mailer';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/require-admin';
import { getSiteUrl } from '@/lib/site-url';
import { signSubscriber } from '@/lib/unsubscribe';
import { verseOfTheDay } from '@/lib/verses';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BATCH = 15;
const TIME_BUDGET = 40_000;

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Accès par la session d'administration, ou par NEWSLETTER_SECRET pour une tâche planifiée. */
async function isAllowed(request: NextRequest): Promise<boolean> {
  const secret = process.env.NEWSLETTER_SECRET;
  const header = request.headers.get('authorization');
  if (secret && header && timingSafeEqual(digest(header), digest(`Bearer ${secret}`))) return true;
  return isAdmin();
}

/**
 * Envoie le verset du jour aux abonnés, par lots. S'il en reste à la fin du temps imparti,
 * la réponse contient `next` : rappeler la route avec { "after": next } pour continuer.
 */
export async function POST(request: NextRequest) {
  if (!(await isAllowed(request))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const account = await getMailAccount();
  if (!account) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const mailer = createMailer(account);

  const started = Date.now();
  const siteUrl = getSiteUrl();
  const content = {
    fr: verseOfTheDay('fr'),
    en: verseOfTheDay('en'),
    date: formatDate(new Date(), 'fr'),
    siteUrl,
  };

  try {
    await mailer.verify();
  } catch (error) {
    console.error('Serveur email injoignable', error);
    mailer.close();
    return NextResponse.json({ error: 'not_sent' }, { status: 503 });
  }

  let after: string | null = await request
    .json()
    .then((body) => (typeof body?.after === 'string' ? body.after : null))
    .catch(() => null);
  let sent = 0;
  let failed = 0;

  try {
    while (Date.now() - started < TIME_BUDGET) {
      const subscribers = await prisma.subscriber.findMany({
        where: after ? { id: { gt: after } } : undefined,
        orderBy: { id: 'asc' },
        take: BATCH,
      });
      if (subscribers.length === 0) return NextResponse.json({ sent, failed, next: null });

      const results = await Promise.allSettled(
        subscribers.map(({ id, email }) => {
          const query = `id=${encodeURIComponent(id)}&t=${signSubscriber(id)}`;
          return mailer.sendMail({
            from: mailFrom(account),
            to: email,
            ...verseEmail({ ...content, unsubscribeUrl: `${siteUrl}/fr/unsubscribe?${query}` }),
            headers: {
              'List-Unsubscribe': `<${siteUrl}/api/unsubscribe?${query}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          });
        })
      );

      results.forEach((result) => {
        if (result.status === 'fulfilled') sent += 1;
        else {
          failed += 1;
          console.error('Verset non envoyé à un abonné', result.reason);
        }
      });
      after = subscribers[subscribers.length - 1].id;
    }
    return NextResponse.json({ sent, failed, next: after });
  } catch (error) {
    console.error('Envoi du verset interrompu', error);
    return NextResponse.json({ error: 'interrupted', sent, failed, next: after }, { status: 500 });
  } finally {
    mailer.close();
  }
}
