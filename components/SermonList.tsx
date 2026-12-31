'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import AttachedFiles from '@/components/AttachedFiles';
import BrandMark, { videoBrand } from '@/components/BrandMark';
import Icon from '@/components/Icon';
import type { SermonItem } from '@/lib/content';
import { formatDate } from '@/lib/dates';
import { pick } from '@/lib/i18n-pick';
import { getEmbeddedVideoUrl, isAudioFile } from '@/lib/videoHelper';

/** Recherche sans tenir compte des accents ni des majuscules. */
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function Sermon({ sermon }: { sermon: SermonItem }) {
  const t = useTranslations('Messages');
  const locale = useLocale();
  const [playing, setPlaying] = useState(false);

  const title = pick(sermon.title, sermon.title_en, locale);
  const verses = pick(sermon.verses, sermon.verses_en, locale);
  const description = pick(sermon.description, sermon.description_en, locale);
  const embed = getEmbeddedVideoUrl(sermon.videoUrl);
  const brand = sermon.videoUrl ? videoBrand(sermon.videoUrl) : null;

  return (
    <li id={sermon.id} className="grid gap-x-10 gap-y-3 border-b border-line py-8 md:grid-cols-[13rem_1fr]">
      <p className="text-ink-soft">
        <span className="block font-semibold text-ink">{sermon.preacher}</span>
        <time dateTime={new Date(sermon.date).toISOString().slice(0, 10)}>{formatDate(sermon.date, locale)}</time>
      </p>
      <div>
        <h2 className="text-[1.375rem]">{title}</h2>
        {verses && <p className="mt-1 font-semibold text-gold-ink">{verses}</p>}
        {description && <p className="mt-3 max-w-[68ch] whitespace-pre-line">{description}</p>}

        {(sermon.videoUrl || sermon.audioUrl) && (
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {embed && (
              <button type="button" onClick={() => setPlaying((value) => !value)} aria-expanded={playing} className="btn btn-primary btn-sm">
                {brand && <BrandMark brand={brand} size={20} />}
                {playing ? t('watch_close') : t('watch')}
              </button>
            )}
            {sermon.videoUrl && !embed && (
              <a href={sermon.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                {brand && <BrandMark brand={brand} size={20} />}
                {t('watch_external')}
              </a>
            )}
            {sermon.audioUrl &&
              (isAudioFile(sermon.audioUrl) ? (
                <audio controls preload="none" src={sermon.audioUrl} aria-label={`${t('listen')} : ${title}`} className="h-11 max-w-full" />
              ) : (
                <a href={sermon.audioUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                  {t('listen')}
                </a>
              ))}
          </div>
        )}

        {playing && embed && (
          <iframe
            src={embed}
            title={t('video_title', { title })}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="mt-5 aspect-video w-full max-w-3xl rounded-lg bg-ink"
          />
        )}
        <AttachedFiles files={sermon.files} title={title} />
      </div>
    </li>
  );
}

export default function SermonList({ sermons }: { sermons: SermonItem[] }) {
  const t = useTranslations('Messages');
  const [query, setQuery] = useState('');

  const found = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return sermons;
    return sermons.filter((s) => {
      const text = fold(
        [s.title, s.title_en, s.preacher, s.verses, s.verses_en, s.description, s.description_en].filter(Boolean).join(' ')
      );
      return words.every((word) => text.includes(word));
    });
  }, [query, sermons]);

  return (
    <>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="max-w-xl">
        <label htmlFor="recherche" className="label">
          {t('search_label')}
        </label>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand" />
          <input
            id="recherche"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search_placeholder')}
            autoComplete="off"
            className="field pl-11 pr-12"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('search_clear')}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink-soft hover:text-brand"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      <p role="status" className="mt-6 text-ink-soft">
        {found.length > 0 ? t('results', { count: found.length }) : t('no_results', { query })}
      </p>

      <ul className="mt-2 border-t border-line">
        {found.map((sermon) => (
          <Sermon key={sermon.id} sermon={sermon} />
        ))}
      </ul>
    </>
  );
}
