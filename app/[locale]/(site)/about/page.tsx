import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';
import { documents } from '@/lib/site-images';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'about', '/about');
}

const beliefs = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('About');

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="temple" focus="54% 50%" />

      <section className="container-page section grid gap-x-16 gap-y-10 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <h2>{t('mission_title')}</h2>
          <p className="verse-text mt-5 max-w-3xl">{t('mission_text')}</p>
        </div>
        <div className="self-start border-l-[6px] border-gold bg-brand p-6 text-white">
          <h2 className="text-xl">{t('motto_title')}</h2>
          <p className="mt-2 font-heading text-2xl font-bold leading-snug">{t('motto_text')}</p>
        </div>
      </section>

      <section id="croyances" className="border-t border-line bg-paper">
        <div className="container-page section">
          <h2>{t('beliefs_title')}</h2>
          <p className="mt-3 text-lg text-ink-soft">{t('beliefs_desc')}</p>
          <ul className="mt-8 grid gap-x-14 md:grid-cols-2">
            {beliefs.map((n) => (
              <li key={n} className="border-t border-line py-6">
                <h3>{t(`b${n}_title`)}</h3>
                <p className="mt-1">{t(`b${n}_desc`)}</p>
                <p className="mt-1 font-semibold text-gold-ink">{t(`b${n}_ref`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page section grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <h2>{t('recognition_title')}</h2>
          <p className="mt-3">{t('recognition_text', { number: church.registration })}</p>
          <p className="mt-5">
            <Link href={`/${locale}/network`} className="link">
              {t('network_link')}
            </Link>
          </p>
        </div>
        <div>
          <h2>{t('documents_title')}</h2>
          <ul className="mt-3 space-y-3">
            <li>
              <a href={documents.handoutFrEn} download className="link">
                {t('doc_handout')}
              </a>
            </li>
            <li>
              <a href={documents.upciPolicyFr} download className="link">
                {t('doc_policy')}
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div>
            <h2>{t('visit_title')}</h2>
            <p className="mt-2 text-lg text-ink-soft">{t('visit_text')}</p>
          </div>
          <Link href={`/${locale}/contact`} className="btn btn-primary shrink-0">
            {t('visit_link')}
          </Link>
        </div>
      </section>
    </>
  );
}
