/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import EventList from '@/components/EventList';
import PageHeader from '@/components/PageHeader';
import ScheduleList from '@/components/ScheduleList';
import { getDepartments, getUpcomingEvents } from '@/lib/content';
import { clockInYaounde } from '@/lib/dates';
import { nextGathering } from '@/lib/schedule';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return pageMetadata(params.locale, 'activities', '/activities');
}

export default async function ActivitiesPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Activities'), getTranslations('Common')]);
  const [events, departments] = await Promise.all([getUpcomingEvents(20), getDepartments()]);
  const { weekday, minutes } = clockInYaounde();

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="musicien" focus="75% 40%" />

      <div className="container-page section">
        <ScheduleList next={nextGathering(weekday, minutes).id} headingLevel="h2" />
      </div>

      <section className="border-t border-line bg-paper">
        <div className="container-page section">
          <h2>{t('events_title')}</h2>
          <div className="mt-8 max-w-3xl">
            {events === null ? (
              <p className="text-lg text-ink-soft">{common('unavailable')}</p>
            ) : events.length === 0 ? (
              <p className="text-lg text-ink-soft">{t('events_empty')}</p>
            ) : (
              <EventList events={events} />
            )}
          </div>
        </div>
      </section>

      <section className="container-page section">
        <h2>{t('departments_title')}</h2>
        {departments === null || departments.length === 0 ? (
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            {departments === null ? common('unavailable') : t('departments_empty')}
          </p>
        ) : (
          <ul className="mt-8 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {departments.map((department) => (
              <li key={department.id} className="border-t border-line pt-6">
                {department.cover && (
                  <img src={department.cover} alt="" loading="lazy" className="mb-4 aspect-[16/9] w-full rounded-lg object-cover" />
                )}
                <h3>{department.name}</h3>
                {department.leader && (
                  <p className="mt-0.5 font-semibold text-ink-soft">{t('leader', { name: department.leader })}</p>
                )}
                {department.description && <p className="mt-2 whitespace-pre-line">{department.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <h2>{t('serve_title')}</h2>
            <p className="mt-2 text-lg text-ink-soft">{t('serve_text')}</p>
          </div>
          <Link href={`/${locale}/contact`} className="btn btn-primary shrink-0">
            {t('serve_link')}
          </Link>
        </div>
      </section>
    </>
  );
}
