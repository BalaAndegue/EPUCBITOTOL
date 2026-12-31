import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import AlbumCard from '@/components/AlbumCard';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import EventList from '@/components/EventList';
import LessonCard from '@/components/LessonCard';
import PaymentMarks from '@/components/PaymentMarks';
import Photo from '@/components/Photo';
import ScheduleList from '@/components/ScheduleList';
import TestimonialForm from '@/components/TestimonialForm';
import { getAlbums, getAnnouncements, getLessons, getSermons, getTestimonials, getUpcomingEvents } from '@/lib/content';
import { clockInYaounde, formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { nextGathering } from '@/lib/schedule';
import { pageMetadata } from '@/lib/seo';
import { church } from '@/lib/site-config';
import { getWhatsAppGroupHref } from '@/lib/site-links';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'home', '');
}

const offers = [1, 2, 3, 4, 5, 6] as const;

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, schedule, access, common, announcementsText, donate] = await Promise.all([
    getTranslations('Home'),
    getTranslations('Schedule'),
    getTranslations('Access'),
    getTranslations('Common'),
    getTranslations('Announcements'),
    getTranslations('Donate'),
  ]);
  const [albums, lessons, events, announcements, sermons, testimonials] = await Promise.all([
    getAlbums(),
    getLessons(),
    getUpcomingEvents(4),
    getAnnouncements(3),
    getSermons(1),
    getTestimonials(4),
  ]);

  const { weekday, minutes } = clockInYaounde();
  const next = nextGathering(weekday, minutes);
  const nextDay =
    next.daysAhead === 0 ? schedule('today') : next.daysAhead === 1 ? schedule('tomorrow') : schedule(`${next.id}_when`);

  const pictured = (albums ?? []).filter(({ files }) => files.length > 0).slice(0, 3);
  const lesson = lessons?.[0];
  const hasNews = Boolean(events?.length || announcements?.length);

  const shortcuts = [
    { key: 'visit', href: `/${locale}/contact` },
    { key: 'photos', href: `/${locale}/activities` },
    { key: 'lesson', href: `/${locale}/sunday-school` },
    sermons?.length ? { key: 'sermon', href: `/${locale}/messages` } : { key: 'group', href: getWhatsAppGroupHref() },
    { key: 'bible', href: `/${locale}/bibles` },
    { key: 'prayer', href: `/${locale}/contact#message` },
  ] as const;

  return (
    <>
      <section className="on-dark overflow-hidden border-b-[6px] border-gold bg-brand-deep text-white">
        <div className="container-page grid items-end gap-x-14 gap-y-10 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="lg:self-center lg:pb-16">
            <h1 className="text-display">
              {t('title')}
              <span className="mt-3 block text-[0.6em] leading-tight tracking-tight text-[#f0cf94]">{t('title_place')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-xl text-white/90">{t('lead')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/contact`} className="btn btn-light">
                {t('cta_visit')}
              </Link>
              <Link href={`/${locale}/activities`} className="btn btn-outline-light">
                {t('cta_photos')}
              </Link>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-xl grid-cols-[1fr_1.45fr_1fr] items-end gap-3 sm:gap-5 lg:max-w-none">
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
        </div>
      </section>

      <section aria-label={t('visit_label')} className="border-b border-line bg-white">
        <dl className="container-page grid gap-x-10 gap-y-5 py-7 md:grid-cols-3">
          <div>
            <dt className="text-ink-soft">{schedule('next_label')}</dt>
            <dd>
              <span className="block font-heading text-xl font-bold leading-snug text-brand">
                {nextDay}, {schedule(`${next.id}_time` as 'sunday_time')}
              </span>
              {schedule(`${next.id}_name`)}
            </dd>
          </div>
          <div className="md:border-l md:border-line md:pl-10">
            <dt className="text-ink-soft">{t('where')}</dt>
            <dd>
              <span className="block font-heading text-xl font-bold leading-snug">{access('address')}</span>
              <Link href={`/${locale}/contact`} className="link">
                {t('find_link')}
              </Link>
            </dd>
          </div>
          <div className="md:border-l md:border-line md:pl-10">
            <dt className="text-ink-soft">{t('call')}</dt>
            <dd>
              <a href={`tel:${church.phones[0].tel}`} className="block font-heading text-xl font-bold leading-snug hover:underline">
                {church.phones[0].display}
              </a>
              <a href={getWhatsAppGroupHref()} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-2">
                <BrandMark brand="whatsapp" size={20} />
                {common('whatsapp_join')}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="container-page py-12 sm:py-16">
        <h2>{t('shortcuts_title')}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {shortcuts.map(({ key, href }) => {
            const external = href.startsWith('http');
            const Tag = external ? 'a' : Link;
            return (
              <li key={key}>
                <Tag
                  href={href}
                  {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group flex h-full flex-col rounded-lg bg-brand-soft p-4 transition-colors hover:bg-brand hover:text-white sm:p-6"
                >
                  <span className="font-heading text-[1.125rem] font-bold leading-snug text-brand group-hover:text-white sm:text-xl">{t(`${key}_title`)}</span>
                  <span className="mt-1 leading-snug">{t(`${key}_desc`)}</span>
                </Tag>
              </li>
            );
          })}
        </ul>
      </section>

      {pictured.length > 0 && (
        <section className="border-y border-line bg-paper">
          <div className="container-page section">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h2>{t('gallery_title')}</h2>
              <Link href={`/${locale}/activities`} className="link">
                {t('gallery_link')}
              </Link>
            </div>
            <ul className={`mt-8 grid gap-x-5 gap-y-9 ${pictured.length > 1 ? 'md:grid-cols-[2fr_1fr]' : ''}`}>
              {pictured.map((album, index) => (
                <li key={album.id} className={index === 0 && pictured.length === 3 ? 'md:row-span-2' : undefined}>
                  <AlbumCard
                    album={album}
                    sizes={`(min-width: 768px) ${index === 0 ? 740 : 360}px, calc(100vw - 2.5rem)`}
                    className={
                      pictured.length === 1
                        ? 'aspect-[4/3] md:aspect-[21/9]'
                        : index === 0
                          ? 'aspect-[4/3] md:aspect-auto md:h-[30rem]'
                          : 'aspect-[4/3] md:aspect-[3/2]'
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {lesson && (
        <section className="container-page section">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2>{t('lesson_section')}</h2>
            <Link href={`/${locale}/sunday-school`} className="link">
              {t('lesson_link')}
            </Link>
          </div>
          <LessonCard lesson={lesson} />
        </section>
      )}

      {hasNews && (
        <section className="border-t border-line bg-paper">
          <div className="container-page section grid gap-x-16 gap-y-14 lg:grid-cols-[1.25fr_1fr]">
            {events && events.length > 0 && (
              <div>
                <h2>{t('events_title')}</h2>
                <ClientMessages namespaces={['Gallery']}>
                  <div className="mt-8">
                    <EventList events={events} />
                  </div>
                </ClientMessages>
              </div>
            )}
            {announcements && announcements.length > 0 && (
              <div>
                <h2>{t('news_title')}</h2>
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
              </div>
            )}
          </div>
        </section>
      )}

      <section className={`container-page section grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.6fr] ${lesson && !hasNews ? 'border-t border-line' : ''}`}>
        <div>
          <h2>{t('program_title')}</h2>
          <p className="mt-3 text-lg text-ink-soft">{t('program_desc')}</p>
        </div>
        <ScheduleList next={next.id} />
      </section>

      <section className="on-dark bg-brand text-white">
        <div className="container-page py-14 sm:py-20">
          <figure className="verse max-w-3xl">
            <blockquote>{t('verse_text')}</blockquote>
            <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-2">
              <span className="font-semibold text-[#f0cf94]">{t('verse_ref')}</span>
              <Link href={`/${locale}/about#croyances`} className="font-semibold underline underline-offset-4">
                {t('believe_link')}
              </Link>
            </figcaption>
          </figure>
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

      <section id="temoignages" className="border-t border-line bg-paper">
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
                      <blockquote className="whitespace-pre-line text-lg">{pick(item.content, item.content_en, locale)}</blockquote>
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
          <div className="rounded-lg border border-line bg-white p-6 sm:p-8">
            <h2 className="mb-6 text-2xl">{t('form_title')}</h2>
            <ClientMessages namespaces={['Home']}>
              <TestimonialForm />
            </ClientMessages>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-14 gap-y-7 py-10 sm:py-12">
          <div>
            <h2>{donate('title')}</h2>
            <p className="mt-2 text-lg text-ink-soft">{donate('lead')}</p>
          </div>
          <PaymentMarks className="text-lg" />
          <Link href={`/${locale}/donate`} className="btn btn-primary">
            {donate('title')}
          </Link>
        </div>
      </section>

      <section className="container-page section grid items-center gap-x-16 gap-y-10 md:grid-cols-2">
        <div className="arch arch-gold mx-auto aspect-square w-full max-w-sm md:mx-0">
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
          <p className="mt-6">
            <Link href={`/${locale}/contact`} className="btn btn-primary">
              {t('find_link')}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
