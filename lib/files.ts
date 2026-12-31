/** Règles sur les fichiers, communes au navigateur et au serveur. */
export const fileKinds = ['image', 'video', 'audio', 'document'] as const;
export type FileKind = (typeof fileKinds)[number];

/** Extensions acceptées. Une adresse /fichiers/… ne peut en avoir une autre. */
export const formats: Record<string, { kind: FileKind; type: string }> = {
  webp: { kind: 'image', type: 'image/webp' },
  jpg: { kind: 'image', type: 'image/jpeg' },
  mp4: { kind: 'video', type: 'video/mp4' },
  webm: { kind: 'video', type: 'video/webm' },
  mp3: { kind: 'audio', type: 'audio/mpeg' },
  m4a: { kind: 'audio', type: 'audio/mp4' },
  ogg: { kind: 'audio', type: 'audio/ogg' },
  pdf: { kind: 'document', type: 'application/pdf' },
  doc: { kind: 'document', type: 'application/msword' },
  docx: { kind: 'document', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  ppt: { kind: 'document', type: 'application/vnd.ms-powerpoint' },
  pptx: { kind: 'document', type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  xls: { kind: 'document', type: 'application/vnd.ms-excel' },
  xlsx: { kind: 'document', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  odt: { kind: 'document', type: 'application/vnd.oasis.opendocument.text' },
  txt: { kind: 'document', type: 'text/plain; charset=utf-8' },
};

const MB = 1024 * 1024;

/** Poids maximal une fois le fichier préparé par le navigateur. */
export const maxBytes: Record<FileKind, number> = { image: 5 * MB, video: 50 * MB, audio: 50 * MB, document: 20 * MB };

/** Plus grand côté d'une vignette, en pixels. */
export const PREVIEW_SIDE = 720;

/** Stockage compris dans l'offre gratuite de Neon. */
export const STORAGE_LIMIT = 5 * 1024 * MB;

/** Un fichier tel que les pages l'affichent. */
export type FileInfo = {
  id: string;
  kind: FileKind;
  name: string;
  url: string;
  /** Vignette d'une photo ou image fixe d'une vidéo. */
  previewUrl: string | null;
  size: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  tone: string | null;
};

/** Légende d'une photo ou titre d'un document, et langue d'une leçon. */
export type AttachedFile = FileInfo & { caption: string | null; lang: string | null };

type FileRow = Omit<FileInfo, 'kind' | 'url' | 'previewUrl'> & { kind: string; path: string; preview: string | null };

export function toFileInfo(row: FileRow): FileInfo {
  const { id, name, size, width, height, duration, tone } = row;
  return {
    id,
    kind: row.kind as FileKind,
    name,
    url: `/fichiers/${id}/${row.path}`,
    previewUrl: row.preview && `/fichiers/${id}/${row.preview}`,
    size,
    width,
    height,
    duration,
    tone,
  };
}

/** Adresses d'une image pour la balise img : le navigateur ne prend la grande photo que si la vignette ne suffit pas. */
export function pictureOf({ kind, url, previewUrl, width, height }: FileInfo): { src?: string; srcSet?: string } {
  const src = previewUrl ?? (kind === 'image' ? url : undefined);
  if (kind !== 'image' || !previewUrl || !width || !height) return { src };
  const small = Math.round(width * Math.min(1, PREVIEW_SIDE / Math.max(width, height)));
  return { src, srcSet: small < width ? `${previewUrl} ${small}w, ${url} ${width}w` : undefined };
}

/** Valeurs du texte « 12 photos et 2 vidéos ». */
export const mediaCount = (total: number, videos: number) => ({
  photos: total - videos,
  videos,
  both: total > videos && videos > 0 ? 'yes' : 'no',
});

export const extensionOf = (name: string) => /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? '';

/** Nom lisible d'un fichier : « Lecon_du_dimanche.docx » devient « Lecon du dimanche ». */
export const withoutExtension = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_+/g, ' ').trim() || name;

/** Poids lisible : 850 Ko, 2,4 Mo. */
export function formatSize(bytes: number, locale = 'fr'): string {
  const units = locale === 'en' ? ['KB', 'MB', 'GB'] : ['Ko', 'Mo', 'Go'];
  if (bytes === 0) return `0 ${units[0]}`;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1000 && unit < 2) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 || unit === 0 ? Math.max(1, Math.round(value)) : Math.round(value * 10) / 10;
  return `${rounded.toLocaleString(locale === 'en' ? 'en-GB' : 'fr-FR')} ${units[unit]}`;
}

/** Durée lisible : 0:42, 12:05, 1:03:20. */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const parts = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  const shown = parts[0] > 0 ? parts : parts.slice(1);
  return shown.map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, '0'))).join(':');
}
