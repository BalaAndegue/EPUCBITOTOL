import { useTranslations } from 'next-intl';
import { fixedGatherings, gatherings, type GatheringId } from '@/lib/schedule';

type Props = { next?: GatheringId; headingLevel?: 'h2' | 'h3' };

/** Programme de la semaine et du mois. Le prochain rendez-vous fixe porte le repère doré. */
export default function ScheduleList({ next, headingLevel: Heading = 'h3' }: Props) {
  const t = useTranslations('Schedule');

  return (
    <ul className="border-t border-line">
      {gatherings.map((id) => {
        const fixed = fixedGatherings.some((g) => g.id === id);
        return (
          <li
            key={id}
            className={`grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[11rem_1fr] ${
              id === next ? 'border-l-4 border-l-gold pl-4 sm:pl-5' : 'pl-5 sm:pl-6'
            }`}
          >
            <p className="font-semibold text-brand">
              {t(`${id}_when`)}
              {fixed && <span className="block font-normal text-ink">{t(`${id}_time` as 'sunday_time')}</span>}
            </p>
            <div>
              <Heading className="text-[1.1875rem]">{t(`${id}_name`)}</Heading>
              <p className="mt-1 text-ink-soft">{t(`${id}_desc`)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
