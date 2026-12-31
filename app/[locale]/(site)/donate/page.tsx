import { getTranslations, setRequestLocale } from 'next-intl/server';
import BrandMark from '@/components/BrandMark';
import PageHeader from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { church, getDonationMethods } from '@/lib/site-config';
import { getWhatsAppDirectHref } from '@/lib/site-links';

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return pageMetadata(params.locale, 'donate', '/donate');
}

export default async function DonatePage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations('Donate');
  const methods = getDonationMethods();
  const phone = church.phones[0];

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="priere-enfants" focus="48% 40%" />

      <div className="container-page section grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
        {methods.length > 0 ? (
          <section>
            <h2>{t('methods_title')}</h2>
            <ul className="mt-6 border-t border-line">
              {methods.map((method) => (
                <li key={method.id} className="border-b border-line py-6">
                  <h3 className="flex items-center gap-3">
                    {method.id !== 'bank' && <BrandMark brand={method.id} size={32} />}
                    {t(method.id)}
                  </h3>
                  {method.id !== 'bank' && <p className="mt-2">{t(`${method.id}_code`)}</p>}
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
                    {method.extra && (
                      <>
                        <dt className="text-ink-soft">{t('bank_name')}</dt>
                        <dd className="font-semibold">{method.extra}</dd>
                      </>
                    )}
                    <dt className="text-ink-soft">{method.id === 'bank' ? t('account') : t('number')}</dt>
                    <dd className="select-all break-all font-heading text-xl font-bold text-brand">{method.number}</dd>
                    {method.holder && (
                      <>
                        <dt className="text-ink-soft">{t('holder')}</dt>
                        <dd className="font-semibold">{method.holder}</dd>
                      </>
                    )}
                  </dl>
                  {method.holder && <p className="mt-2 text-ink-soft">{t('check')}</p>}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="self-start border-l-[6px] border-gold bg-paper p-6 sm:p-9">
            <h2>{t('none_title')}</h2>
            <p className="mt-3 text-lg">{t('none_text')}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href={getWhatsAppDirectHref(t('none_prefill'))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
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
