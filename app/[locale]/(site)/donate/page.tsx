import { getTranslations, setRequestLocale } from 'next-intl/server';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import DonationForm from '@/components/DonationForm';
import PageHeader from '@/components/PageHeader';
import PaymentMarks from '@/components/PaymentMarks';
import { paymentMode } from '@/lib/payments';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';
import { getWhatsAppDirectHref } from '@/lib/site-links';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'donate', '/donate');
}

export default async function DonatePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Donate');
  const mode = paymentMode();
  const phone = church.phones[0];

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="priere-enfants" focus="48% 40%" />

      <div className="container-page section grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
        {mode !== 'off' ? (
          <section>
            <h2>{t('form_title')}</h2>
            <ClientMessages namespaces={['Donate']}>
              <DonationForm test={mode === 'test'} />
            </ClientMessages>
          </section>
        ) : (
          <section className="self-start border-l-[6px] border-gold bg-paper p-6 sm:p-9">
            <h2>{t('form_title')}</h2>
            <PaymentMarks size={60} className="mt-6 text-lg" />
            <p className="mt-6 text-lg">{t('none_text')}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href={getWhatsAppDirectHref(t('none_prefill'))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <BrandMark brand="whatsapp" size={20} />
                {t('none_whatsapp')}
              </a>
              <a href={`tel:${phone.tel}`} className="link">
                {t('none_call', { phone: phone.display })}
              </a>
            </div>
          </section>
        )}

        <div className="space-y-8">
          <section>
            <h2 className="text-xl">{t('onsite_title')}</h2>
            <p className="mt-2">{t('onsite_text')}</p>
          </section>
          <section>
            <h2 className="text-xl">{t('receipt_title')}</h2>
            <p className="mt-2">{t('receipt_text')}</p>
          </section>
          <section>
            <h2 className="text-xl">{t('safety_title')}</h2>
            <p className="mt-2">{t('safety_text')}</p>
          </section>
        </div>
      </div>

      <section className="on-dark bg-brand-deep text-white">
        <div className="container-page py-14">
          <figure className="verse max-w-3xl">
            <blockquote>{t('verse')}</blockquote>
            <figcaption className="mt-4 font-semibold text-gold">{t('verse_ref')}</figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
