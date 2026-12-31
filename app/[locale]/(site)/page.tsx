import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import ClientMessages from '@/components/ClientMessages';
import EventList from '@/components/EventList';
import Photo from '@/components/Photo';
import ScheduleList from '@/components/ScheduleList';
import TestimonialForm from '@/components/TestimonialForm';
import { getAnnouncements, getTestimonials, getUpcomingEvents } from '@/lib/content';
import { clockInYaounde, formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { nextGathering } from '@/lib/schedule';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';
import { getWhatsAppGroupHref } from '@/lib/site-links';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return pageMetadata(params.locale, 'home', '');
}

const offers = [1, 2, 3, 4, 5, 6] as const;

export default async function HomePage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, schedule, access, common, announcementsText] = await Promise.all([
    getTranslations('Home'),
    getTranslations('Schedule'),
    getTranslations('Access'),
    getTranslations('Common'),
    getTranslations('Announcements'),
  ]);
  const [events, announcements, testimonials] = await Promise.all([
    getUpcomingEvents(4),
    getAnnouncements(3),
    getTestimonials(4),
  ]);

  const { weekday, minutes } = clockInYaounde();
  const next = nextGathering(weekday, minutes);
  const nextDay =
    next.daysAhead === 0 ? schedule('today') : next.daysAhead === 1 ? schedule('tomorrow') : schedule(`${next.id}_when`);

  const agendaDown = events === null || announcements === null;
  const agendaEmpty = events?.length === 0 && announcements?.length === 0;

  return (
    <>
      <section className="container-page grid items-center gap-x-14 gap-y-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.08fr_1fr] lg:pb-20">
        <div>
          <h1 className="text-display">
            {t('title')}
            <span className="mt-3 block text-[0.6em] leading-tight tracking-tight text-brand">{t('title_place')}</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl text-ink-soft">{t('lead')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${locale}/contact`} className="btn btn-primary">
              {t('cta_visit')}
            </Link>
            <Link href={`/${locale}/messages`} className="btn btn-outline">
              {t('cta_listen')}
            </Link>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-xl lg:max-w-none">
          <div className="grid grid-cols-[1fr_1.45fr_1fr] items-end gap-3 px-2 sm:gap-5 sm:px-4">
            <div className="arch aspect-[1/2]">
              <Photo name="musicien" sizes="(min-width: 1024px) 160px, 28vw" focus="78% 40%" eager />
            </div>
            <div className="arch aspect-[5/9]">
              <Photo name="temple" sizes="(min-width: 1024px) 380px, 60vw" focus="54% 50%" eager />
            </div>
            <div className="arch aspect-[1/2]">
              <Photo name="bapteme" sizes="(min-width: 1024px) 160px, 28vw" focus="62% 30%" eager />
            </div>
          </div>
          <div className="mt-4 h-1.5 bg-gold" />
          <figcaption className="mt-3 text-ink-soft">{t('photo_caption')}</figcaption>
        </figure>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page section grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2>{t('program_title')}</h2>
            <p className="mt-3 text-lg text-ink-soft">{t('program_desc')}</p>
            <div className="on-dark mt-8 max-w-md border-l-[6px] border-gold bg-brand p-6 text-white">
              <p className="font-semibold">{schedule('next_label')}</p>
              <p className="mt-2 font-heading text-2xl font-bold leading-snug">
                {nextDay}, {schedule(`${next.id}_time` as 'sunday_time')}
              </p>
              <p className="mt-1">{schedule(`${next.id}_name`)}</p>
            </div>
            <p className="mt-8">
              <Link href={`/${locale}/activities`} className="link">
                {t('program_link')}
              </Link>
            </p>
          </div>
          <ScheduleList next={next.id} />
        </div>
      </section>

      <section className="container-page section">
        <h2>{t('offer_title')}</h2>
        <dl className="mt-8 grid gap-x-14 sm:grid-cols-2">
          {offers.map((n) => (
            <div key={n} className="border-t border-line py-5">
              <dt className="font-heading text-[1.1875rem] font-bold text-brand">{t(`offer${n}_title`)}</dt>
              <dd className="mt-1">{t(`offer${n}_desc`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="on-dark bg-brand-deep text-white">
        <div className="container-page py-14 sm:py-16">
          <figure className="verse max-w-3xl">
            <blockquote>{t('verse_text')}</blockquote>
            <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-2">
              <span className="font-semibold text-gold">{t('verse_ref')}</span>
              <Link href={`/${locale}/about#croyances`} className="font-semibold underline underline-offset-4">
                {t('believe_link')}
              </Link>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="container-page section">
        {agendaDown || agendaEmpty ? (
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2>{t('events_title')}</h2>
              <p className="mt-3 text-lg text-ink-soft">{agendaDown ? common('unavailable') : t('agenda_empty')}</p>
            </div>
            <a href={getWhatsAppGroupHref()} target="_blank" rel="noopener noreferrer" className="btn btn-outline shrink-0">
              {common('whatsapp_join')}
            </a>
          </div>
        ) : (
          <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <h2>{t('events_title')}</h2>
              <div className="mt-8">
                {events.length > 0 ? <EventList events={events} /> : <p className="text-ink-soft">{t('events_empty')}</p>}
              </div>
            </div>
            <div>
              <h2>{t('news_title')}</h2>
              {announcements.length > 0 ? (
                <>
                  <ul className="mt-6 border-t border-line">
                    {announcements.map((item) => (
                      <li key={item.id} className="border-b border-line py-4">
                        {item.isUrgent && <span className="tag tag-urgent mb-2">{announcementsText('urgent')}</span>}
                        <h3>
                          <Link href={`/${locale}/announcements#${item.id}`} className="hover:text-brand hover:underline">
                            {pick(item.title, item.title_en, locale)}
                          </Link>
                        </h3>
                        <p className="mt-0.5 text-ink-soft">{formatDate(item.createdAt, locale)}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6">
                    <Link href={`/${locale}/announcements`} className="link">
                      {t('news_link')}
                    </Link>
                  </p>
                </>
              ) : (
                <p className="mt-8 text-ink-soft">{t('news_empty')}</p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="container-page pb-14 sm:pb-20">
        <h2>{t('gallery_title')}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-12">
          <Photo
            name="culte"
            sizes="(min-width: 768px) 660px, 100vw"
            className="col-span-2 h-full w-full rounded-lg object-cover md:col-span-7 md:row-span-2"
          />
          <Photo
            name="ceremonie"
            sizes="(min-width: 768px) 460px, 50vw"
            className="aspect-[4/3] w-full rounded-lg object-cover md:col-span-5"
          />
          <Photo
            name="priere-enfants"
            sizes="(min-width: 768px) 460px, 50vw"
            className="aspect-[4/3] w-full rounded-lg object-cover md:col-span-5"
          />
          <Photo
            name="familles"
            sizes="(min-width: 768px) 660px, 100vw"
            className="col-span-2 aspect-[16/9] w-full rounded-lg object-cover md:col-span-12 md:aspect-[21/9]"
            focus="50% 45%"
          />
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page section grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <h2>{t('testimonials_title')}</h2>
            {testimonials === null || testimonials.length === 0 ? (
              <p className="mt-4 text-lg text-ink-soft">
                {testimonials === null ? common('unavailable') : t('testimonials_empty')}
              </p>
            ) : (
              <ul className="mt-8 space-y-9">
                {testimonials.map((item) => (
                  <li key={item.id}>
                    <figure>
                      <blockquote className="whitespace-pre-line text-lg">
                        {pick(item.content, item.content_en, locale)}
                      </blockquote>
                      <figcaption className="mt-2 font-semibold text-brand">
                        {item.name}
                        {item.role && <span className="font-normal text-ink-soft">, {item.role}</span>}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border border-line bg-white p-6 sm:p-8">
            <h2 className="mb-6 text-2xl">{t('form_title')}</h2>
            <ClientMessages namespaces={['Home']}>
              <TestimonialForm />
            </ClientMessages>
          </div>
        </div>
      </section>

      <section className="container-page section grid items-center gap-x-16 gap-y-10 md:grid-cols-2">
        <div className="arch mx-auto aspect-square w-full max-w-sm md:mx-0">
          <Photo name="facade" sizes="(min-width: 768px) 384px, 90vw" focus="55% 50%" />
        </div>
        <div>
          <h2>{t('find_title')}</h2>
          <address className="mt-4 text-xl not-italic">
            {access('address')}
            <span className="block text-ink-soft">{access('landmark')}</span>
            <span className="block text-ink-soft">{access('city')}</span>
          </address>
          <p className="mt-4 text-xl">
            <a href={`tel:${church.phones[0].tel}`} className="link">
              {church.phones[0].display}
            </a>
          </p>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link href={`/${locale}/contact`} className="btn btn-primary">
              {t('find_link')}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
