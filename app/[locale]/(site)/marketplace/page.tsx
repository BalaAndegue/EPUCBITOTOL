import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { getAlbums, getAnnouncements, getLessons, getSermons } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'marketplace', '/marketplace');
}

const sections = [
  { key: 'activities', path: 'activities' },
  { key: 'lessons', path: 'sunday-school' },
  { key: 'messages', path: 'messages' },
  { key: 'announcements', path: 'announcements' },
  { key: 'bibles', path: 'bibles' },
  { key: 'community', path: 'community' },
  { key: 'network', path: 'network' },
  { key: 'about', path: 'about' },
  { key: 'contact', path: 'contact' },
  { key: 'donate', path: 'donate' },
] as const;

export default async function DirectoryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations('Marketplace'), getTranslations('Navigation')]);
  const [albums, lessons, sermons, announcements] = await Promise.all([
    getAlbums(),
    getLessons(),
    getSermons(300),
    getAnnouncements(40),
  ]);

  const countFor: Partial<Record<(typeof sections)[number]['key'], string>> = {};
  if (albums?.length) countFor.activities = t('albums_count', { count: albums.length });
  if (lessons?.length) countFor.lessons = t('lessons_count', { count: lessons.length });
  if (sermons?.length) countFor.messages = t('sermons_count', { count: sermons.length });
  if (announcements?.length) countFor.announcements = t('announcements_count', { count: announcements.length });

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} />

      <div className="container-page section">
        <ul className="grid gap-x-14 border-t border-line md:grid-cols-2">
          {sections.map(({ key, path }) => (
            <li key={key} className="border-b border-line">
              <Link href={`/${locale}/${path}`} className="group block py-5">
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
              {sermons.slice(0, 3).map((sermon) => (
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
