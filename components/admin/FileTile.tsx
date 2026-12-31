/* eslint-disable @next/next/no-img-element */
import Icon from '@/components/Icon';
import { extensionOf, formatDuration, type FileInfo } from '@/lib/files';

/** Aperçu d'un fichier : la photo, l'image fixe de la vidéo, ou le type du document. */
export default function FileTile({ file, className = '' }: { file: FileInfo; className?: string }) {
  const picture = file.previewUrl ?? (file.kind === 'image' ? file.url : null);

  return (
    <span
      className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-brand-soft ${className}`}
      style={file.tone ? { background: file.tone } : undefined}
    >
      {picture ? (
        <img src={picture} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <span className="font-heading text-xl font-bold uppercase text-brand">{extensionOf(file.url)}</span>
      )}
      {file.kind === 'video' && (
        <span className="on-dark absolute bottom-0 left-0 flex items-center gap-1 rounded-tr-lg bg-ink px-2 py-1 text-sm text-white">
          <Icon name="play" className="h-3 w-3" />
          {file.duration === null ? 'Vidéo' : formatDuration(file.duration)}
        </span>
      )}
    </span>
  );
}
