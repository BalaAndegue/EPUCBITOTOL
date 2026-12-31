import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageHeader from '@/components/PageHeader';
import { formatDate } from '@/lib/dates';
import { pageMetadata } from '@/lib/seo';
import { verseOfTheDay } from '@/lib/verses';

export const dynamic = 'force-dynamic';

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return pageMetadata(params.locale, 'bibles', '/bibles');
}

const gateway = (book: string, version: string) =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(`${book} 3`)}&version=${version}`;

const versions = [
  {
    language: 'lang_fr',
    lang: 'fr',
    items: [
      {
        name: 'Louis Segond 1910',
        text: 'lsg_desc',
        read: gateway('Jean', 'LSG'),
        pdf: 'https://ebible.org/pdf/fraLSG/fraLSG_all.pdf',
      },
      { name: 'Nouvelle Édition de Genève', text: 'neg_desc', read: gateway('Jean', 'NEG1979') },
      { name: 'Segond 21', text: 's21_desc', read: gateway('Jean', 'SG21') },
      { name: 'Bible du Semeur', text: 'bds_desc', read: gateway('Jean', 'BDS') },
      { name: 'Ostervald', text: 'ost_desc', read: 'https://saintebible.com/ost/john/3.htm' },
    ],
  },
  {
    language: 'lang_en',
    lang: 'en',
    items: [
      {
        name: 'King James Version',
        text: 'kjv_desc',
        read: gateway('John', 'KJV'),
        pdf: 'https://ebible.org/pdf/eng-kjv/eng-kjv_all.pdf',
      },
    ],
  },
] as const;

const apps = [
  {
    name: 'YouVersion',
    text: 'app_youversion',
    android: 'https://play.google.com/store/apps/details?id=com.sirma.mobile.bible.android',
    iphone: 'https://apps.apple.com/app/id282935706',
  },
  {
    name: 'Olive Tree',
    text: 'app_olivetree',
    android: 'https://play.google.com/store/apps/details?id=biblereader.olivetree',
    iphone: 'https://apps.apple.com/app/id332615624',
  },
] as const;

export default async function BiblesPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations('Bibles');
  const verse = verseOfTheDay(locale);

  return (
    <>
      <PageHeader title={t('title')} lead={t('lead')} photo="estrade" focus="46% 50%" />

      <section className="on-dark bg-brand-deep text-white">
        <div className="container-page py-12 sm:py-16">
          <h2 className="text-xl">
            {t('verse_title')}, {formatDate(new Date(), locale)}
          </h2>
          <figure className="verse mt-6 max-w-3xl">
            <blockquote>{verse.text}</blockquote>
            <figcaption className="mt-4 font-semibold text-gold">{verse.ref}</figcaption>
          </figure>
        </div>
      </section>

      <section className="container-page section">
        <h2>{t('versions_title')}</h2>
        {versions.map((group) => (
          <div key={group.lang} className="mt-8 grid gap-x-10 gap-y-2 md:grid-cols-[9rem_1fr]">
            <h3 className="pt-6 text-brand">{t(group.language)}</h3>
            <ul>
              {group.items.map((version) => (
                <li
                  key={version.name}
                  className="flex flex-col gap-x-10 gap-y-3 border-t border-line py-6 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="max-w-xl">
                    <h4 lang={group.lang} className="font-heading text-[1.1875rem] font-bold">
                      {version.name}
                    </h4>
                    <p className="mt-0.5 text-ink-soft">{t(version.text)}</p>
                  </div>
                  <p className="flex shrink-0 flex-wrap gap-x-6 gap-y-2">
                    <a href={version.read} target="_blank" rel="noopener noreferrer" className="link">
                      {t('read')}
                      <span className="sr-only"> : {version.name}</span>
                    </a>
                    {'pdf' in version && (
                      <a href={version.pdf} target="_blank" rel="noopener noreferrer" className="link">
                        {t('download')}
                        <span className="sr-only"> : {version.name}</span>
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-page section">
          <h2>{t('apps_title')}</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">{t('apps_desc')}</p>
          <ul className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
            {apps.map((app) => (
              <li key={app.name} className="border-t border-line pt-6">
                <h3>{app.name}</h3>
                <p className="mt-1">{t(app.text)}</p>
                <p className="mt-3 flex gap-6">
                  <a href={app.android} target="_blank" rel="noopener noreferrer" className="link">
                    {t('android')}
                    <span className="sr-only"> : {app.name}</span>
                  </a>
                  <a href={app.iphone} target="_blank" rel="noopener noreferrer" className="link">
                    {t('iphone')}
                    <span className="sr-only"> : {app.name}</span>
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
