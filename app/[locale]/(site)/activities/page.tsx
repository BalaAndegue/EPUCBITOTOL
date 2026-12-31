/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import ClientMessages from '@/components/ClientMessages';
import EventList from '@/components/EventList';
import Gallery from '@/components/Gallery';
import PageHeader from '@/components/PageHeader';
import ScheduleList from '@/components/ScheduleList';
import { getAlbums, getDepartments, getUpcomingEvents } from '@/lib/content';
import { clockInYaounde, formatDate } from '@/lib/dates';
import { mediaCount } from '@/lib/files';
import { pick } from '@/lib/i18n-pick';
import { nextGathering } from '@/lib/schedule';
import { pageMetadata } from '@/lib/seo';
import { slugFor } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'activities', '/activities');
}

export default async function ActivitiesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Activities'), getTranslations('Common')]);
  const [albums, events, departments] = await Promise.all([getAlbums(), getUpcomingEvents(20), getDepartments()]);
  const { weekday, minutes } = clockInYaounde();
  const filled = albums?.filter((album) => album.files.length > 0) ?? null;

  const jumps = [
    { id: 'photos', label: t('photos_title') },
    ...(events?.length === 0 ? [] : [{ id: 'evenements', label: t('events_title') }]),
    { id: 'horaires', label: t('schedule_title') },
    ...(departments && departments.length > 0 ? [{ id: 'departements', label: t('departments_title') }] : []),
  ];

  return (
    <ClientMessages namespaces={['Gallery']}>
      <PageHeader title={t('title')} lead={t('lead')} photo="musicien" focus="75% 40%">
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-1">
          {jumps.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} className="inline-flex min-h-[2.75rem] items-center font-semibold underline decoration-gold decoration-2 underline-offset-[6px]">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <section id="photos" className="container-page section">
        <h2 className="sr-only">{t('photos_title')}</h2>
        {filled === null || filled.length === 0 ? (
          <p className="text-lg text-ink-soft">{filled === null ? common('unavailable') : t('photos_empty')}</p>
        ) : (
          <ul className="space-y-14 sm:space-y-20">
            {filled.map((album, index) => {
              const title = pick(album.title, album.title_en, locale);
              const href = `/${locale}/activities/${slugFor(album)}`;
              return (
                <li key={album.id}>
                  <article>
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                      <h3 className="text-[1.5rem] sm:text-[1.875rem]">
                        <Link href={href} className="hover:text-brand hover:underline">
                          {title}
                        </Link>
                      </h3>
                      <p className="text-ink-soft">
                        {album.date && `${formatDate(album.date, locale)}, `}
                        <Link href={href} className="link">
                          {t('count', mediaCount(album.count, album.videos))}
                        </Link>
                      </p>
                    </div>
                    <Gallery files={album.files} title={title} layout="mosaic" more={{ count: album.count, href }} eager={index === 0} />
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {events?.length !== 0 && (
        <section id="evenements" className="border-t border-line bg-paper">
          <div className="container-page section">
            <h2>{t('events_title')}</h2>
            <div className="mt-8 max-w-3xl">
              {events ? <EventList events={events} /> : <p className="text-lg text-ink-soft">{common('unavailable')}</p>}
            </div>
          </div>
        </section>
      )}

      <section id="horaires" className="border-t border-line">
        <div className="container-page section">
          <h2>{t('schedule_title')}</h2>
          <div className="mt-8">
            <ScheduleList next={nextGathering(weekday, minutes).id} />
          </div>
        </div>
      </section>

      {departments && departments.length > 0 && (
        <section id="departements" className="border-t border-line bg-paper">
          <div className="container-page section">
            <h2>{t('departments_title')}</h2>
            <ul className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {departments.map((department) => {
                const [photo] = department.files;
                return (
                  <li key={department.id}>
                    {photo && (
                      <img
                        src={photo.previewUrl ?? photo.url}
                        alt=""
                        loading="lazy"
                        className="mb-4 aspect-[4/3] w-full rounded-lg object-cover"
                        style={{ background: photo.tone ?? undefined, objectPosition: '50% 32%' }}
                      />
                    )}
                    <h3>{pick(department.name, department.name_en, locale)}</h3>
                    {department.leader && <p className="mt-0.5 font-semibold text-ink-soft">{t('leader', { name: department.leader })}</p>}
                    {department.description && (
                      <p className="mt-2 whitespace-pre-line">{pick(department.description, department.description_en, locale)}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section className="on-dark bg-brand-deep text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <h2>{t('serve_title')}</h2>
            <p className="mt-2 text-lg text-white/85">{t('serve_text')}</p>
          </div>
          <Link href={`/${locale}/contact`} className="btn btn-light shrink-0">
            {t('serve_link')}
          </Link>
        </div>
      </section>
    </ClientMessages>
  );
}
