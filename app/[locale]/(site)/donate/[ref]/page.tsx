import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { formatAmount } from '@/lib/donation';
import { findDonation, isDonationRef } from '@/lib/payments';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

type Props = { params: Promise<{ locale: string; ref: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, ref } = await params;
  return { ...(await pageMetadata(locale, 'donation', `/donate/${ref}`)), robots: { index: false } };
}

async function lookUp(ref: string) {
  const limit = rateLimit(`suivi-don:${clientIp((await headers()).get('x-forwarded-for'))}`, 40, 60 * 1000);
  if (!limit.ok) return { state: 'unavailable' } as const;
  try {
    return (await findDonation(ref)) ?? ({ state: 'unknown' } as const);
  } catch (error) {
    console.error('Don non vérifié', error);
    return { state: 'unavailable' } as const;
  }
}

/** Page où Fapshi renvoie le donateur. L'état du paiement est toujours demandé à Fapshi, jamais lu dans l'adresse. */
export default async function DonationPage({ params }: Props) {
  const { locale, ref } = await params;
  if (!isDonationRef(ref)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('Donation');
  const donation = await lookUp(ref);
  const { state } = donation;
  const phone = church.phones[0];

  return (
    <div className="container-page py-20 sm:py-28">
      <h1>{t(`${state}_title`)}</h1>
      <div className={`mt-6 max-w-2xl border-l-4 py-1 pl-5 text-lg ${state === 'failed' ? 'border-danger' : 'border-gold'}`}>
        <p>{t(`${state}_text`, { amount: 'amount' in donation ? formatAmount(donation.amount, locale) : '' })}</p>
        {'id' in donation && (
          <p className="mt-3 text-ink-soft">
            {t('reference')} <span className="select-all font-semibold text-ink">{donation.id}</span>
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        {(state === 'created' || state === 'failed') && (
          <Link href={`/${locale}/donate`} className="btn btn-primary">
            {t('start_again')}
          </Link>
        )}
        {(state === 'created' || state === 'pending' || state === 'unavailable') && (
          <a href={`/${locale}/donate/${ref}`} className={state === 'created' ? 'btn btn-outline' : 'btn btn-primary'}>
            {t('check_again')}
          </a>
        )}
        {state === 'received' ? (
          <Link href={`/${locale}`} className="btn btn-primary">
            {t('home')}
          </Link>
        ) : (
          <a href={`tel:${phone.tel}`} className="link">
            {t('call', { phone: phone.display })}
          </a>
        )}
      </div>
    </div>
  );
}
