import { getTranslations, setRequestLocale } from 'next-intl/server';
import ClientMessages from '@/components/ClientMessages';
import UnsubscribeForm from '@/components/UnsubscribeForm';
import { pageMetadata } from '@/lib/seo';
import { verifySubscriber } from '@/lib/unsubscribe';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return { ...(await pageMetadata(locale, 'unsubscribe', '/unsubscribe')), robots: { index: false } };
}

export default async function UnsubscribePage({ params, searchParams }: Props) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const t = await getTranslations('Unsubscribe');
  const id = String(query.id ?? '');
  const signature = String(query.t ?? '');

  return (
    <div className="container-page py-20 sm:py-28">
      <h1>{t('title')}</h1>
      <ClientMessages namespaces={['Unsubscribe']}>
        <UnsubscribeForm id={id} signature={signature} valid={verifySubscriber(id, signature)} />
      </ClientMessages>
    </div>
  );
}
