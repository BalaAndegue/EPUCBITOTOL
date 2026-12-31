import { extensionOf, formats, formatSize, maxBytes, type FileKind } from '@/lib/files';

/**
 * Prépare un fichier dans le navigateur, avant l'envoi : photos et vidéos allégées, position GPS et modèle du
 * téléphone effacés, vignette créée. Le serveur vérifie ensuite ce qu'il reçoit (lib/file-store.ts).
 */
export type PreparedFile = {
  name: string;
  extension: string;
  body: Blob;
  preview: Blob | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  tone: string | null;
};

/** Erreur dont le texte s'adresse à la personne qui envoie le fichier. */
export class FileProblem extends Error {}

const PHOTO_SIDE = 1920;
const PREVIEW_SIDE = 720;
const VIDEO_SIDE = 1280;
const VIDEO_BITRATE = 1_200_000;

const otherExtensions: Record<string, { kind: FileKind; as: string }> = {
  jpeg: { kind: 'image', as: 'jpg' },
  opus: { kind: 'audio', as: 'ogg' },
  oga: { kind: 'audio', as: 'ogg' },
};

function kindOf(file: File): FileKind | null {
  const extension = extensionOf(file.name);
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  return formats[extension]?.kind ?? otherExtensions[extension]?.kind ?? (/^hei[cf]$/.test(extension) ? 'image' : null);
}

const kindLabels: Record<FileKind, string> = {
  image: 'des photos',
  video: 'des vidéos',
  audio: 'des enregistrements MP3 ou M4A',
  document: 'des documents PDF, Word, PowerPoint ou Excel',
};

const listKinds = (kinds: FileKind[]) => {
  const names = kinds.map((kind) => kindLabels[kind]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}` : names[0];
};

/** Valeur de l'attribut « accept » du sélecteur de fichiers. */
export function acceptFor(kinds: FileKind[]): string {
  const extensions = Object.entries(formats).filter(([, { kind }]) => kinds.includes(kind) && (kind === 'audio' || kind === 'document'));
  return [
    ...(kinds.includes('image') ? ['image/*'] : []),
    ...(kinds.includes('video') ? ['video/*'] : []),
    ...extensions.map(([extension]) => `.${extension}`),
    ...(kinds.includes('audio') ? ['.opus'] : []),
  ].join(',');
}

export async function prepareFile(file: File, kinds: FileKind[], onProgress: (ratio: number) => void): Promise<PreparedFile> {
  const kind = kindOf(file);
  if (!kind || !kinds.includes(kind)) throw new FileProblem(`Ce type de fichier n’est pas accepté ici. Vous pouvez envoyer ${listKinds(kinds)}.`);
  if (file.size === 0) throw new FileProblem('Ce fichier est vide.');

  if (kind === 'image') return prepareImage(file);
  if (kind === 'video') return oneVideoAtATime(() => prepareVideo(file, onProgress));

  const extension = extensionOf(file.name);
  const known = formats[extension] ? extension : otherExtensions[extension].as;
  if (file.size > maxBytes[kind]) {
    throw new FileProblem(`Ce fichier pèse ${formatSize(file.size)}. La limite est de ${formatSize(maxBytes[kind])}.`);
  }
  const duration = kind === 'audio' ? await audioDuration(file) : null;
  return { name: file.name, extension: known, body: file, preview: null, width: null, height: null, duration, tone: null };
}

/* Photos */

type Drawable = HTMLImageElement | HTMLVideoElement;

function draw(source: Drawable, width: number, height: number, side: number): HTMLCanvasElement {
  const scale = Math.min(1, side / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new FileProblem('Ce navigateur ne sait pas préparer les photos. Essayez avec Chrome.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** WebP, ou JPEG sur les iPhone, qui ne savent pas écrire le WebP. */
async function encode(canvas: HTMLCanvasElement, quality: number): Promise<{ blob: Blob; extension: 'webp' | 'jpg' }> {
  const webp = await toBlob(canvas, 'image/webp', quality);
  if (webp?.type === 'image/webp') return { blob: webp, extension: 'webp' };
  const jpeg = await toBlob(canvas, 'image/jpeg', quality);
  if (!jpeg) throw new FileProblem('Cette photo n’a pas pu être préparée. Réessayez.');
  return { blob: jpeg, extension: 'jpg' };
}

function averageTone(canvas: HTMLCanvasElement): string | null {
  const small = document.createElement('canvas');
  small.width = 8;
  small.height = 8;
  const context = small.getContext('2d');
  if (!context) return null;
  context.drawImage(canvas, 0, 0, 8, 8);
  const { data } = context.getImageData(0, 0, 8, 8);
  const sum = [0, 0, 0];
  data.forEach((value, index) => {
    if (index % 4 < 3) sum[index % 4] += value;
  });
  return `#${sum.map((value) => Math.round(value / 64).toString(16).padStart(2, '0')).join('')}`;
}

async function prepareImage(file: File): Promise<PreparedFile> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new FileProblem(
        /hei[cf]$/i.test(file.name) || /hei[cf]/.test(file.type)
          ? 'Ce navigateur ne lit pas les photos HEIC. Envoyez-la depuis l’iPhone, ou enregistrez-la en JPEG.'
          : 'Cette image n’est pas lisible. Elle est peut-être abîmée.'
      );
    });

    const large = draw(image, image.naturalWidth, image.naturalHeight, PHOTO_SIDE);
    let main = await encode(large, 0.82);
    for (const quality of [0.72, 0.6]) {
      if (main.blob.size > 700 * 1024) main = await encode(large, quality);
    }
    const small = draw(image, image.naturalWidth, image.naturalHeight, PREVIEW_SIDE);
    const preview = await encode(small, 0.74);
    return {
      name: file.name,
      extension: main.extension,
      body: main.blob,
      preview: preview.blob,
      width: large.width,
      height: large.height,
      duration: null,
      tone: averageTone(small),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* Sons */

function audioDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (value: number | null) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 8000);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? Math.round(audio.duration) : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}

/* Vidéos */

let lastVideo: Promise<unknown> = Promise.resolve();

/** La conversion occupe tout le processeur : une seule à la fois. */
function oneVideoAtATime<T>(work: () => Promise<T>): Promise<T> {
  const result = lastVideo.then(work, work);
  lastVideo = result.catch(() => undefined);
  return result;
}

const TOO_LONG =
  'Même allégée, cette vidéo dépasse 50 Mo. Raccourcissez-la, ou mettez-la sur YouTube et collez son lien dans une prédication ou une annonce.';

async function prepareVideo(file: File, onProgress: (ratio: number) => void): Promise<PreparedFile> {
  const lighter = await lighten(file, onProgress);
  // Sans conversion possible, la vidéo part telle quelle si tous les téléphones savent la lire.
  const extension = lighter ? 'mp4' : extensionOf(file.name);
  if (!lighter && extension !== 'mp4' && extension !== 'webm') {
    throw new FileProblem('Ce navigateur ne sait pas convertir cette vidéo. Essayez avec Chrome sur un ordinateur, ou envoyez un fichier MP4.');
  }
  const body = lighter ?? file;
  if (body.size > maxBytes.video) throw new FileProblem(TOO_LONG);

  const still = await stillImage(body);
  if (!still) throw new FileProblem('Cette vidéo n’est pas lisible dans ce navigateur. Essayez avec Chrome, ou envoyez un fichier MP4.');
  return { name: file.name, extension, body, ...still };
}

/** Vidéo MP4 (H.264) qui démarre sans attendre la fin du téléchargement. null : conversion impossible ici. */
async function lighten(file: File, onProgress: (ratio: number) => void): Promise<Blob | null> {
  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, Quality } = await import('mediabunny');
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) return null;
    const [codec, width, height, duration] = await Promise.all([
      track.getCodec(),
      track.getDisplayWidth(),
      track.getDisplayHeight(),
      input.computeDuration(),
    ]);
    const bitrate = (file.size * 8) / Math.max(1, duration);
    if (duration * VIDEO_BITRATE > maxBytes.video * 8 * 1.1 && file.size > maxBytes.video) throw new FileProblem(TOO_LONG);

    // Les vidéos reçues par WhatsApp sont déjà légères : on change l'emballage, pas les images.
    const side = Math.max(width, height);
    const light = codec === 'avc' && side <= VIDEO_SIDE && bitrate < VIDEO_BITRATE * 1.6;
    const scale = Math.min(1, VIDEO_SIDE / side);
    const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2);

    const target = new BufferTarget();
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target }),
      tracks: 'primary',
      video: light
        ? { codec: 'avc' }
        : {
            codec: 'avc',
            width: even(width),
            height: even(height),
            fit: 'contain',
            frameRate: 30,
            quality: new Quality({ bitrate: VIDEO_BITRATE, bitrateMode: 'variable' }),
          },
      // Efface la position GPS et le modèle du téléphone.
      tags: {},
      showWarnings: false,
    });
    const lost = conversion.discardedTracks.filter(({ reason }) => !reason.startsWith('max_track_count'));
    if (!conversion.isValid || lost.length > 0) return null;
    conversion.onProgress = (ratio) => onProgress(ratio);
    await conversion.execute();
    return target.buffer ? new Blob([target.buffer], { type: 'video/mp4' }) : null;
  } catch (error) {
    if (error instanceof FileProblem) throw error;
    console.warn('Vidéo non convertie', error);
    return null;
  } finally {
    input.dispose();
  }
}

type Still = Pick<PreparedFile, 'preview' | 'width' | 'height' | 'duration' | 'tone'>;

/** Image fixe prise au début de la vidéo, avec ses dimensions et sa durée. */
function stillImage(body: Blob): Promise<Still | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(body);
    const video = document.createElement('video');
    const finish = (value: Still | null) => {
      clearTimeout(timer);
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 20_000);

    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.onerror = () => finish(null);
    video.onloadeddata = () => {
      video.currentTime = Number.isFinite(video.duration) ? Math.min(1, video.duration / 4) : 0;
    };
    video.onseeked = async () => {
      const { videoWidth: width, videoHeight: height, duration } = video;
      if (!width) return finish(null);
      const canvas = draw(video, width, height, PREVIEW_SIDE);
      const tone = averageTone(canvas);
      const { blob } = await encode(canvas, 0.74);
      finish({ preview: blob, width, height, duration: Number.isFinite(duration) ? Math.round(duration) : null, tone });
    };
    video.src = url;
  });
}
