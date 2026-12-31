import { getTranslations, setRequestLocale } from 'next-intl/server';
import ClientMessages from '@/components/ClientMessages';
import UnsubscribeForm from '@/components/UnsubscribeForm';
import { pageMetadata } from '@/lib/seo';
import { verifySubscriber } from '@/lib/unsubscribe';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string }; searchParams: Record<string, string | string[] | undefined> };

export async function generateMetadata({ params }: Props) {
  return { ...(await pageMetadata(params.locale, 'unsubscribe', '/unsubscribe')), robots: { index: false } };
}

export default async function UnsubscribePage({ params: { locale }, searchParams }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations('Unsubscribe');
  const id = String(searchParams.id ?? '');
  const signature = String(searchParams.t ?? '');

  return (
    <div className="container-page py-20 sm:py-28">
      <h1>{t('title')}</h1>
      <ClientMessages namespaces={['Unsubscribe']}>
        <UnsubscribeForm id={id} signature={signature} valid={verifySubscriber(id, signature)} />
      </ClientMessages>
    </div>
  );
}
