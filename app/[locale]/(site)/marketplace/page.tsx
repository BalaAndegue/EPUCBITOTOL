import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { getContentCounts, getSermons } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return pageMetadata(params.locale, 'marketplace', '/marketplace');
}

const sections = [
  'activities',
  'messages',
  'announcements',
  'bibles',
  'community',
  'network',
  'about',
  'contact',
  'donate',
] as const;

export default async function DirectoryPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations('Marketplace'), getTranslations('Navigation')]);
  const [counts, sermons] = await Promise.all([getContentCounts(), getSermons(3)]);

  const countFor: Partial<Record<(typeof sections)[number], string>> = {};
  if (counts?.events) countFor.activities = t('events_count', { count: counts.events });
  if (counts?.sermons) countFor.messages = t('sermons_count', { count: counts.sermons });
  if (counts?.announcements) countFor.announcements = t('announcements_count', { count: counts.announcements });

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} />

      <div className="container-page section">
        <ul className="grid gap-x-14 border-t border-line md:grid-cols-2">
          {sections.map((key) => (
            <li key={key} className="border-b border-line">
              <Link href={`/${locale}/${key}`} className="group block py-5">
                <span className="font-heading text-xl font-bold text-brand group-hover:underline">{nav(key)}</span>
                <span className="mt-0.5 block">{t(`${key}_desc`)}</span>
                {countFor[key] && <span className="mt-0.5 block font-semibold text-gold-ink">{countFor[key]}</span>}
              </Link>
            </li>
          ))}
        </ul>

        {sermons && sermons.length > 0 && (
          <section className="mt-16">
            <h2>{t('latest_sermons')}</h2>
            <ul className="mt-5 border-t border-line">
              {sermons.map((sermon) => (
                <li key={sermon.id} className="border-b border-line py-4">
                  <h3>{pick(sermon.title, sermon.title_en, locale)}</h3>
                  <p className="text-ink-soft">
                    {sermon.preacher}, {formatDate(sermon.date, locale)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
