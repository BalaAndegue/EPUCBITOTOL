import { getTranslations, setRequestLocale } from 'next-intl/server';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import ContactForm from '@/components/ContactForm';
import PageHeader from '@/components/PageHeader';
import { fixedGatherings } from '@/lib/schedule';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'contact', '/contact');
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, access, schedule] = await Promise.all([
    getTranslations('Contact'),
    getTranslations('Access'),
    getTranslations('Schedule'),
  ]);

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="facade" focus="55% 50%" />

      <div className="container-page section grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_1.25fr]">
        <div className="space-y-9">
          <section>
            <h2 className="text-xl">{t('address_title')}</h2>
            <address className="mt-2 not-italic">
              {access('address')}
              <br />
              {access('landmark')}
              <br />
              {access('city')}
              <br />
              {t('po_box', { number: church.poBox })}
            </address>
          </section>

          <section>
            <h2 className="text-xl">{access('how_title')}</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-brand">
              <li>{access('how_1')}</li>
              <li>{access('how_2')}</li>
              <li>{access('how_3')}</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl">{t('phone_title')}</h2>
            <ul className="mt-2 space-y-1">
              {church.phones.map(({ display, tel }) => (
                <li key={tel}>
                  <a href={`tel:${tel}`} className="link">
                    {display}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl">{t('email_title')}</h2>
            <ul className="mt-2 space-y-1">
              {church.emails.map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`} className="link break-words">
                    {email}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl">{t('hours_title')}</h2>
            <ul className="mt-2 space-y-1">
              {fixedGatherings.map(({ id }) => (
                <li key={id}>
                  {schedule(`${id}_when`)}, {schedule(`${id}_time` as 'sunday_time')} : {schedule(`${id}_name`)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section id="message" className="self-start rounded-lg border border-line bg-white p-6 sm:p-9">
          <h2 className="mb-6">{t('form_title')}</h2>
          <ClientMessages namespaces={['Contact']}>
            <ContactForm />
          </ClientMessages>
        </section>
      </div>

      <section aria-label={t('map_title')} className="border-t border-line">
        <iframe
          src={church.mapEmbed}
          title={t('map_title')}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[24rem] w-full border-0 bg-paper sm:h-[28rem]"
        />
        <p className="container-page py-4">
          <a href={church.mapUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-2">
            <BrandMark brand="googleMaps" size={22} />
            {access('map_link')}
          </a>
        </p>
      </section>
    </>
  );
}
