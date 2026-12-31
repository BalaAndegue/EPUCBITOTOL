/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Icon from '@/components/Icon';
import { formatDuration, type AttachedFile } from '@/lib/files';
import { layRows } from '@/lib/photo-rows';

type Props = {
  /** Photos et vidéos, dans l'ordre d'affichage. */
  files: AttachedFile[];
  /** Nom de l'activité, repris dans le texte des photos sans légende. */
  title: string;
  /** « mosaic » : cinq vignettes au plus. « wall » : toutes, sans rien recadrer. */
  layout: 'mosaic' | 'wall';
  /** Nombre total de photos quand la liste reçue est incomplète, et page qui les montre toutes. */
  more?: { count: number; href: string };
  /** Charge les premières vignettes sans attendre : la galerie est en haut de la page. */
  eager?: boolean;
};

/** Place de chaque vignette selon leur nombre. La première est toujours la plus grande. */
const mosaics: Record<number, string[]> = {
  1: ['col-span-4 row-span-2'],
  2: ['col-span-2 row-span-2', 'col-span-2 row-span-2'],
  3: ['col-span-4 row-span-2 sm:col-span-2', 'col-span-2', 'col-span-2'],
  4: ['col-span-4 row-span-2 sm:col-span-2', 'col-span-4 sm:col-span-2', 'col-span-2 sm:col-span-1', 'col-span-2 sm:col-span-1'],
  5: ['col-span-4 row-span-2 sm:col-span-2', 'col-span-2 sm:col-span-1', 'col-span-2 sm:col-span-1', 'col-span-2 sm:col-span-1', 'col-span-2 sm:col-span-1'],
};

/** Activité en photos verticales : des vignettes verticales, côte à côte sur un grand écran. */
const uprights: Record<number, string[]> = {
  1: ['col-span-4'],
  2: ['col-span-3', 'col-span-3'],
  3: ['col-span-2', 'col-span-2', 'col-span-2'],
  4: ['col-span-3', 'col-span-3', 'col-span-3', 'col-span-3'],
  5: ['col-span-3', 'col-span-3', 'col-span-2', 'col-span-2', 'col-span-2'],
};

const ratioOf = ({ width, height }: AttachedFile) => (width && height ? width / height : 4 / 3);

export default function Gallery({ files, title, layout, more, eager = false }: Props) {
  const t = useTranslations('Gallery');
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const shown = layout === 'mosaic' ? files.slice(0, 5) : files;
  const hidden = more ? more.count - shown.length : files.length - shown.length;
  const ratios = shown.map(ratioOf);
  const upright = layout === 'mosaic' && ratios.filter((ratio) => ratio < 1).length * 2 > ratios.length;
  const narrow = layout === 'wall' ? layRows(ratios, 350, 300) : [];
  const wide = layout === 'wall' ? layRows(ratios, 1100, ratios.length > 12 ? 300 : 400) : [];
  const describe = (file: AttachedFile, position: number) =>
    file.caption ?? t(file.kind === 'video' ? 'video_alt' : 'photo_alt', { number: position + 1, title });

  const goTo = useCallback((position: number, behavior: ScrollBehavior) => {
    const box = track.current;
    box?.scrollTo({ left: position * box.clientWidth, behavior });
  }, []);

  const show = (position: number) => {
    setIndex(position);
    setOpen(true);
    dialog.current?.showModal();
    // Sur un téléphone, le bouton « retour » doit fermer la photo, pas quitter la page.
    window.history.pushState({ ...window.history.state, photo: true }, '');
    requestAnimationFrame(() => goTo(position, 'instant'));
  };

  const close = useCallback(() => {
    if (window.history.state?.photo) window.history.back();
    else dialog.current?.close();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onBack = () => dialog.current?.close();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goTo(Math.min(files.length - 1, index + 1), 'smooth');
      if (event.key === 'ArrowLeft') goTo(Math.max(0, index - 1), 'smooth');
    };
    window.addEventListener('popstate', onBack);
    window.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('popstate', onBack);
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, index, files.length, goTo]);

  // Une vidéo s'arrête dès qu'on passe à la photo suivante.
  useEffect(() => {
    track.current?.querySelectorAll('video').forEach((video) => {
      if (!open || Number(video.dataset.index) !== index) video.pause();
    });
  }, [index, open]);

  const current = files[index];
  const control = 'flex h-12 w-12 items-center justify-center rounded-lg hover:bg-white/15 disabled:opacity-30';

  return (
    <>
      <ul
        className={
          layout === 'wall'
            ? 'photo-wall'
            : upright
              ? 'grid grid-cols-6 gap-1.5 sm:grid-cols-[repeat(var(--columns),minmax(0,18rem))] sm:gap-2'
              : 'grid auto-rows-[6.75rem] grid-cols-4 gap-1.5 sm:auto-rows-[10rem] sm:gap-2 lg:auto-rows-[13rem]'
        }
        style={upright ? ({ '--columns': shown.length } as React.CSSProperties) : undefined}
      >
        {shown.map((file, position) => {
          const ratio = ratios[position];
          const last = layout === 'mosaic' && position === shown.length - 1 && hidden > 0;
          const picture = file.previewUrl ?? (file.kind === 'image' ? file.url : null);
          const label = describe(file, position);
          const content = (
            <>
              {picture && (
                <img
                  src={picture}
                  srcSet={file.kind === 'image' && file.previewUrl && file.width ? `${file.previewUrl} 720w, ${file.url} ${file.width}w` : undefined}
                  sizes={
                    layout === 'wall'
                      ? `(min-width: 1180px) ${Math.round(wide[position].share * 1116)}px, (min-width: 640px) ${Math.round(wide[position].share * 95)}vw, ${Math.round(narrow[position].share * 92)}vw`
                      : position === 0 && !upright
                        ? '(min-width: 640px) 560px, 100vw'
                        : '(min-width: 640px) 280px, 50vw'
                  }
                  alt={last ? '' : label}
                  loading={eager && position < 5 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{ objectPosition: upright ? '50% 45%' : ratio < 1 ? '50% 28%' : '50% 40%' }}
                />
              )}
              {file.kind === 'video' && (
                <span className="absolute bottom-0 left-0 flex items-center gap-1.5 rounded-tr-lg bg-ink px-3 py-1.5 font-semibold text-white">
                  <Icon name="play" className="h-3.5 w-3.5" />
                  {file.duration === null ? t('video') : formatDuration(file.duration)}
                </span>
              )}
              {last && (
                <span className="absolute inset-0 flex items-center justify-center bg-[rgb(42_14_73_/_0.62)] px-2 text-center font-heading text-lg font-bold text-white sm:text-2xl">
                  {t('more', { count: hidden + 1 })}
                </span>
              )}
            </>
          );
          const shape = 'group relative block h-full w-full overflow-hidden bg-brand-soft';
          return (
            <li
              key={file.id}
              className={`overflow-hidden rounded-lg ${
                layout === 'wall' ? '' : upright ? `aspect-[3/4] sm:col-span-1 ${uprights[shown.length][position]}` : mosaics[shown.length][position]
              }`}
              style={
                layout === 'wall'
                  ? ({
                      '--ratio': ratio,
                      '--share': narrow[position].share,
                      '--gaps': narrow[position].gaps,
                      '--share-wide': wide[position].share,
                      '--gaps-wide': wide[position].gaps,
                    } as React.CSSProperties)
                  : undefined
              }
            >
              {last && more ? (
                <a href={more.href} className={shape}>
                  {content}
                </a>
              ) : (
                <a
                  href={file.url}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    show(position);
                  }}
                  className={shape}
                  style={file.tone ? { background: file.tone } : undefined}
                >
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        aria-label={title}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => setOpen(false)}
        className="on-dark m-0 h-[100dvh] max-h-none w-screen max-w-none bg-ink p-0 text-white"
      >
        {open && current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 px-3 py-2 sm:px-5">
              <p className="mr-auto pl-1 font-semibold" aria-live="polite">
                {t('position', { number: index + 1, count: files.length })}
              </p>
              <a href={current.url} download={`${current.name}.${current.url.split('.').pop()}`} className="flex min-h-[3rem] items-center px-3 font-semibold hover:underline">
                {t('download')}
              </a>
              <button type="button" onClick={close} aria-label={t('close')} className={control}>
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>

            <div
              ref={track}
              tabIndex={-1}
              onScroll={(event) => {
                const { scrollLeft, clientWidth } = event.currentTarget;
                setIndex(Math.round(scrollLeft / clientWidth));
              }}
              className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            >
              {files.map((file, position) => (
                <figure key={file.id} className="flex h-full w-full shrink-0 snap-center snap-always items-center justify-center px-2 sm:px-6">
                  {file.kind === 'video' ? (
                    <video
                      controls
                      playsInline
                      preload="none"
                      data-index={position}
                      src={file.url}
                      poster={file.previewUrl ?? undefined}
                      aria-label={describe(file, position)}
                      className="max-h-full max-w-full rounded-lg"
                      style={file.width && file.height ? { aspectRatio: `${file.width} / ${file.height}` } : undefined}
                    />
                  ) : (
                    <img
                      src={file.url}
                      alt={describe(file, position)}
                      width={file.width ?? undefined}
                      height={file.height ?? undefined}
                      loading={Math.abs(position - index) <= 1 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
                    />
                  )}
                </figure>
              ))}
            </div>

            <div className="flex min-h-[4rem] items-center gap-3 px-3 py-2 sm:px-5">
              <button type="button" disabled={index === 0} onClick={() => goTo(index - 1, 'smooth')} aria-label={t('previous')} className={control}>
                <Icon name="previous" className="h-6 w-6" />
              </button>
              <p className="min-w-0 flex-1 text-center">{current.caption}</p>
              <button type="button" disabled={index === files.length - 1} onClick={() => goTo(index + 1, 'smooth')} aria-label={t('next')} className={control}>
                <Icon name="next" className="h-6 w-6" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
