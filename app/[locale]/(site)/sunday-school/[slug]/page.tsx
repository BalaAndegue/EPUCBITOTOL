import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import AttachedFiles, { documentLink, DocumentLink } from '@/components/AttachedFiles';
import BrandMark from '@/components/BrandMark';
import ClientMessages from '@/components/ClientMessages';
import { useDocumentLabel } from '@/components/LessonCard';
import RichText from '@/components/RichText';
import { getLesson, getLessons } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import type { AttachedFile } from '@/lib/files';
import { pick } from '@/lib/i18n-pick';
import { contentMetadata } from '@/lib/seo';
import { getWhatsAppShareHref } from '@/lib/site-links';
import { getSiteUrl } from '@/lib/site-url';
import { idFromSlug, slugFor } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = (await getLesson(idFromSlug(slug)))?.lesson;
  if (!lesson) return {};
  return contentMetadata(locale, 'lessons', `/sunday-school/${slugFor(lesson)}`, {
    title: pick(lesson.title, lesson.title_en, locale),
    description: pick(lesson.summary, lesson.summary_en, locale) || pick(lesson.verse, lesson.verse_en, locale),
  });
}

/** Sur un téléphone, les documents se trouvent aussi au-dessus du texte. */
function QuickDocuments({ files }: { files: AttachedFile[] }) {
  const labelOf = useDocumentLabel();
  return (
    <p className="mt-5 flex flex-wrap gap-x-6 gap-y-3 lg:hidden">
      {files.map((file) => (
        <a key={file.id} {...documentLink(file)} className="link">
          {labelOf(file)}
        </a>
      ))}
    </p>
  );
}

function Documents({ files }: { files: AttachedFile[] }) {
  const labelOf = useDocumentLabel();
  return (
    <ul className="mt-3 space-y-3">
      {files.map((file) => (
        <li key={file.id}>
          <DocumentLink file={file} label={labelOf(file)} />
        </li>
      ))}
    </ul>
  );
}

export default async function LessonPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, common] = await Promise.all([getTranslations('Lessons'), getTranslations('Common')]);
  const [found, lessons] = await Promise.all([getLesson(idFromSlug(slug)), getLessons()]);
  if (found === null) return <p className="container-page section text-lg">{common('unavailable')}</p>;

  const { lesson } = found;
  if (!lesson) notFound();
  const address = `/${locale}/sunday-school/${slugFor(lesson)}`;
  if (slug !== slugFor(lesson)) permanentRedirect(address);

  const title = pick(lesson.title, lesson.title_en, locale);
  const verse = pick(lesson.verse, lesson.verse_en, locale);
  const summary = pick(lesson.summary, lesson.summary_en, locale);
  const own = locale === 'en' ? lesson.body_en : lesson.body;
  const body = own ?? lesson.body ?? lesson.body_en;
  const documents = lesson.files.filter(({ kind }) => kind === 'document');
  const media = lesson.files.filter(({ kind }) => kind !== 'document');

  const position = (lessons ?? []).findIndex(({ id }) => id === lesson.id);
  const newer = position > 0 ? lessons?.[position - 1] : undefined;
  const older = position >= 0 ? lessons?.[position + 1] : undefined;

  return (
    <ClientMessages namespaces={['Gallery']}>
      <article className="container-page pb-16 pt-8 sm:pb-20 sm:pt-10">
        <p>
          <Link href={`/${locale}/sunday-school`} className="link">
            {t('back')}
          </Link>
        </p>

        <header className="mt-5 max-w-3xl border-b-2 border-gold pb-7">
          <p className="font-semibold text-ink-soft">{t('lesson_of', { date: formatDate(lesson.date, locale) })}</p>
          <h1 className="mt-2">{title}</h1>
          {verse && <p className="mt-3 text-lg font-semibold text-gold-ink">{verse}</p>}
          {summary && <p className="mt-3 text-xl text-ink-soft">{summary}</p>}
          {body && documents.length > 0 && <QuickDocuments files={documents} />}
        </header>

        <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,44rem)_1fr]">
          <div className="min-w-0 text-[1.125rem] leading-[1.7]">
            {body ? (
              <>
                {!own && <p className="mb-6 border-l-4 border-line pl-4 text-ink-soft">{t(locale === 'en' ? 'only_french' : 'only_english')}</p>}
                <div lang={own ? undefined : locale === 'en' ? 'fr' : 'en'}>
                  <RichText doc={body} />
                </div>
              </>
            ) : (
              <p>{documents.length > 0 ? t('documents_only') : t('no_text')}</p>
            )}
            <AttachedFiles files={media} title={title} className="mt-8" />
          </div>

          <aside className="space-y-9 lg:sticky lg:top-28 lg:self-start">
            {documents.length > 0 && (
              <section>
                <h2 className="text-xl">{t('documents_title')}</h2>
                <Documents files={documents} />
              </section>
            )}
            <p>
              <a href={getWhatsAppShareHref(`${title}\n${getSiteUrl()}${address}`)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <BrandMark brand="whatsapp" size={20} />
                {t('share')}
              </a>
            </p>
          </aside>
        </div>
      </article>

      {(newer || older) && (
        <nav aria-label={t('others_label')} className="border-t border-line bg-paper">
          <ul className="container-page grid gap-6 py-10 sm:grid-cols-2">
            {[
              { lesson: older, label: t('previous') },
              { lesson: newer, label: t('next') },
            ].map(({ lesson: other, label }) =>
              other ? (
                <li key={label}>
                  <Link href={`/${locale}/sunday-school/${slugFor(other)}`} className="group block">
                    <span className="block text-ink-soft">{label}</span>
                    <span className="font-heading text-xl font-bold leading-snug text-brand group-hover:underline">
                      {pick(other.title, other.title_en, locale)}
                    </span>
                  </Link>
                </li>
              ) : null
            )}
          </ul>
        </nav>
      )}
    </ClientMessages>
  );
}
