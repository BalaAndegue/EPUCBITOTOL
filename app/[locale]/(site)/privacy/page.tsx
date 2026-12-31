import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { paymentMode } from '@/lib/payments';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'privacy', '/privacy');
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Privacy');

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} />
      <div className="container-page prose-page py-4 pb-16 sm:pb-20">
        <h2>{t('collect_title')}</h2>
        <ul>
          <li>{t('collect_contact')}</li>
          <li>{t('collect_testimonial')}</li>
          <li>{t('collect_newsletter')}</li>
        </ul>
        <h2>{t('analytics_title')}</h2>
        <p>{t('analytics_text')}</p>
        <h2>{t('third_title')}</h2>
        <p>{t('third_text')}</p>
        {paymentMode() !== 'off' && <p>{t('third_donations')}</p>}
        <h2>{t('rights_title')}</h2>
        <p>{t('rights_text', { email: church.emails[0], phone: church.phones[0].display })}</p>
      </div>
    </>
  );
}
