import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'legal', '/legal');
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} />
      <div className="container-page prose-page py-4 pb-16 sm:pb-20">
        <h2>{t('publisher_title')}</h2>
        <p>{t('publisher_text', { number: church.registration })}</p>
        <p>{t('publisher_address', { poBox: church.poBox })}</p>
        <p>{t('publisher_contact', { phone: church.phones[0].display, email: church.emails[1] })}</p>
        <h2>{t('host_title')}</h2>
        <p>{t('host_text')}</p>
        <h2>{t('credits_title')}</h2>
        <p>{t('credits_text')}</p>
        <h2>{t('rights_title')}</h2>
        <p>{t('rights_text')}</p>
      </div>
    </>
  );
}
