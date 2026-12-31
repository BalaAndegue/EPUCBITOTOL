import { useLocale, useTranslations } from 'next-intl';
import Gallery from '@/components/Gallery';
import { extensionOf, formatDuration, formatSize, type AttachedFile } from '@/lib/files';

type Props = { files: AttachedFile[]; title: string; className?: string };

const isVisual = ({ kind }: AttachedFile) => kind === 'image' || kind === 'video';

/** Un PDF s'ouvre dans le navigateur, les autres documents se téléchargent sous leur vrai nom. */
export const documentLink = (file: AttachedFile) => ({
  href: file.url,
  ...(extensionOf(file.url) === 'pdf' ? { target: '_blank' } : { download: `${file.caption || file.name}.${extensionOf(file.url)}` }),
});

/** Lien de téléchargement d'un document, avec son type et son poids. */
export function DocumentLink({ file, label }: { file: AttachedFile; label?: string }) {
  const locale = useLocale();

  return (
    <a
      {...documentLink(file)}
      className="group flex min-h-[3.25rem] items-center gap-4 rounded-lg border border-line bg-white px-4 py-3 hover:border-brand"
    >
      <span className="w-14 shrink-0 rounded bg-brand-soft py-1 text-center text-sm font-bold uppercase text-brand-deep">{extensionOf(file.url)}</span>
      <span className="min-w-0">
        <span className="block break-words font-semibold leading-snug text-brand group-hover:underline">{label ?? (file.caption || file.name)}</span>
        <span className="block text-[0.9375rem] text-ink-soft">{formatSize(file.size, locale)}</span>
      </span>
    </a>
  );
}

/** Photos, vidéos, sons et documents joints à une annonce, un événement ou une prédication. */
export default function AttachedFiles({ files, title, className = 'mt-5' }: Props) {
  const t = useTranslations('Gallery');
  const visual = files.filter(isVisual);
  const sounds = files.filter(({ kind }) => kind === 'audio');
  const documents = files.filter(({ kind }) => kind === 'document');
  if (files.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {visual.length > 0 && <Gallery files={visual} title={title} layout={visual.length > 5 ? 'mosaic' : 'wall'} />}
      {sounds.map((file) => (
        <div key={file.id} className="max-w-xl">
          <p className="font-semibold">
            {file.caption || file.name}
            {file.duration !== null && <span className="font-normal text-ink-soft">, {formatDuration(file.duration)}</span>}
          </p>
          <audio controls preload="none" src={file.url} aria-label={`${t('listen')} : ${file.caption || file.name}`} className="mt-2 h-12 w-full" />
        </div>
      ))}
      {documents.length > 0 && (
        <ul className="grid max-w-3xl gap-3 sm:grid-cols-2">
          {documents.map((file) => (
            <li key={file.id}>
              <DocumentLink file={file} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
