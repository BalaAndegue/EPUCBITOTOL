import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import LessonCard from '@/components/LessonCard';
import PageHeader from '@/components/PageHeader';
import { getLessons } from '@/lib/content';
import { dateParts } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { pageMetadata } from '@/lib/seo';
import { slugFor } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, 'lessons', '/sunday-school');
}

export default async function LessonsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, common, schedule] = await Promise.all([
    getTranslations('Lessons'),
    getTranslations('Common'),
    getTranslations('Schedule'),
  ]);
  const lessons = await getLessons();
  const [latest, ...older] = lessons ?? [];

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="priere-enfants" focus="50% 40%">
        <p className="mt-6 text-lg font-semibold text-[#f0cf94]">
          {schedule('sunday_when')}, {schedule('sunday_time')}
        </p>
      </PageHeader>

      <div className="container-page section">
        {!latest ? (
          <p className="text-lg text-ink-soft">{lessons === null ? common('unavailable') : t('empty')}</p>
        ) : (
          <>
            <LessonCard lesson={latest} heading="h2" />
            {older.length > 0 && (
              <section className="mt-14">
                <h2>{t('older_title')}</h2>
                <ul className="mt-6 border-t border-line">
                  {older.map((lesson) => {
                    const { day, month } = dateParts(lesson.date, locale);
                    const verse = pick(lesson.verse, lesson.verse_en, locale);
                    const summary = pick(lesson.summary, lesson.summary_en, locale);
                    return (
                      <li key={lesson.id} className="border-b border-line">
                        <Link href={`/${locale}/sunday-school/${slugFor(lesson)}`} className="group flex gap-5 py-6 sm:gap-8">
                          <span className="w-20 shrink-0 text-center leading-tight">
                            <span className="block font-heading text-3xl font-bold text-brand">{day}</span>
                            <span className="block">{month}</span>
                            <span className="block text-ink-soft">{new Date(lesson.date).getUTCFullYear()}</span>
                          </span>
                          <span className="min-w-0">
                            <span className="block font-heading text-[1.375rem] font-bold leading-snug group-hover:text-brand group-hover:underline">
                              {pick(lesson.title, lesson.title_en, locale)}
                            </span>
                            {verse && <span className="mt-0.5 block font-semibold text-gold-ink">{verse}</span>}
                            {summary && <span className="mt-1.5 block max-w-[68ch]">{summary}</span>}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
