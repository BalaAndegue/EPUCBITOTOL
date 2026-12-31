/* eslint-disable @next/next/no-img-element */
import { useLocale, useTranslations } from 'next-intl';
import type { EventItem } from '@/lib/content';
import { dateParts, formatTime } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';

export default function EventList({ events }: { events: EventItem[] }) {
  const t = useTranslations('Events');
  const locale = useLocale();

  return (
    <ul className="space-y-8">
      {events.map((event) => {
        const { weekday, day, month } = dateParts(event.date, locale);
        return (
          <li key={event.id} className="flex gap-5">
            <p className="w-16 shrink-0 border-t-[3px] border-gold pt-2 text-center leading-tight">
              <span className="block font-heading text-3xl font-bold text-brand">{day}</span>
              <span className="block">{month}</span>
            </p>
            <div className="min-w-0 flex-1">
              <h3>{pick(event.title, event.title_en, locale)}</h3>
              <p className="mt-0.5 font-semibold text-ink-soft">
                <span className="first-letter:uppercase">{weekday}</span>
                {event.time && ` ${t('at', { time: formatTime(event.time, locale) })}`}
                {event.location && `, ${event.location}`}
              </p>
              <p className="mt-2 whitespace-pre-line">{pick(event.description, event.description_en, locale)}</p>
              {event.cover && (
                <img src={event.cover} alt="" loading="lazy" className="mt-4 max-h-96 w-auto max-w-full rounded-lg" />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
