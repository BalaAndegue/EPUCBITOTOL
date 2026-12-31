import { getTranslations, setRequestLocale } from 'next-intl/server';
import BrandMark from '@/components/BrandMark';
import PageHeader from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { getWhatsAppDirectHref, getWhatsAppGroupHref } from '@/lib/site-links';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'community', '/community');
}

const services = [1, 2, 3, 4, 5] as const;

export default async function CommunityPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Community'), getTranslations('Common')]);

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="familles" focus="62% 50%" />

      <section className="container-page section grid gap-x-16 gap-y-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2>{t('wa_title')}</h2>
          <p className="mt-4 text-lg">{t('wa_desc')}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-lg marker:text-brand">
            <li>{t('wa_point1')}</li>
            <li>{t('wa_point2')}</li>
            <li>{t('wa_point3')}</li>
          </ul>
        </div>
        <div className="self-start rounded-lg border border-line bg-white p-6">
          <a href={getWhatsAppGroupHref()} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
            <BrandMark brand="whatsapp" size={22} />
            {common('whatsapp_join')}
          </a>
          <p className="mt-4 text-ink-soft">{t('wa_note')}</p>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page section">
          <h2>{t('serve_title')}</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">{t('serve_desc')}</p>
          <ul className="mt-8 border-t border-line">
            {services.map((n) => {
              const name = t(`s${n}_title`);
              return (
                <li
                  key={n}
                  className="grid items-baseline gap-x-10 gap-y-2 border-b border-line py-6 md:grid-cols-[15rem_1fr_auto]"
                >
                  <h3>{name}</h3>
                  <p>{t(`s${n}_desc`)}</p>
                  <a
                    href={getWhatsAppDirectHref(t('ask_prefill', { name }))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    {t('ask')}
                    <span className="sr-only"> : {name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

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
