import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { documentLink } from '@/components/AttachedFiles';
import type { LessonItem } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { extensionOf, type AttachedFile } from '@/lib/files';
import { pick } from '@/lib/i18n-pick';
import { slugFor } from '@/lib/slug';

/** « PDF en français », « Word en anglais » : ce que contient chaque document. */
export function useDocumentLabel() {
  const t = useTranslations('Lessons');
  const formats: Record<string, string> = { pdf: 'PDF', doc: 'Word', docx: 'Word', ppt: 'PowerPoint', pptx: 'PowerPoint', xls: 'Excel', xlsx: 'Excel' };
  return (file: AttachedFile) => {
    const format = formats[extensionOf(file.url)] ?? extensionOf(file.url).toUpperCase();
    return file.lang ? t(file.lang === 'en' ? 'document_en' : 'document_fr', { format }) : format;
  };
}

/** La leçon la plus récente, mise en avant sur l'accueil et en tête de la liste. */
export default function LessonCard({ lesson, heading: Heading = 'h3' }: { lesson: LessonItem; heading?: 'h2' | 'h3' }) {
  const t = useTranslations('Lessons');
  const locale = useLocale();
  const labelOf = useDocumentLabel();
  const verse = pick(lesson.verse, lesson.verse_en, locale);
  const summary = pick(lesson.summary, lesson.summary_en, locale);
  const documents = lesson.files.filter(({ kind }) => kind === 'document');

  return (
    <article className="on-dark grid gap-x-16 gap-y-7 border-b-[6px] border-gold bg-brand p-6 text-white sm:p-9 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-center lg:p-11">
      <div>
        <p className="font-semibold">{t('lesson_of', { date: formatDate(lesson.date, locale) })}</p>
        <Heading className="mt-2 text-[1.625rem] leading-tight sm:text-[2rem]">{pick(lesson.title, lesson.title_en, locale)}</Heading>
        {verse && <p className="mt-3 font-semibold text-[#f0cf94]">{verse}</p>}
        {summary && <p className="mt-3 max-w-2xl text-lg">{summary}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:flex-col lg:items-stretch lg:text-center">
        <Link href={`/${locale}/sunday-school/${slugFor(lesson)}`} className="btn btn-light">
          {t('read')}
        </Link>
        {documents.map((file) => (
          <a
            key={file.id}
            {...documentLink(file)}
            className="font-semibold underline underline-offset-4 hover:decoration-2"
          >
            {labelOf(file)}
          </a>
        ))}
      </div>
    </article>
  );
}
