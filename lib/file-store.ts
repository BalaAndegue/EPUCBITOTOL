import 'server-only';
import { randomBytes } from 'crypto';
import { dangerouslyDeleteByTag } from '@vercel/functions';
import type { File } from '@prisma/client';
import { formats, maxBytes, withoutExtension, type FileKind } from '@/lib/files';
import { prisma } from '@/lib/prisma';
import { toSlug } from '@/lib/slug';
import { deleteObject, objectSize, readObject, signUpload } from '@/lib/storage';

/** Vie d'un fichier : annoncé, envoyé par le navigateur, vérifié, puis un jour supprimé. */

export type NewFile = {
  name: string;
  extension: string;
  size: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  tone: string | null;
  previewExtension: 'webp' | 'jpg' | null;
};

export class FileError extends Error {}

const DAY = 24 * 60 * 60 * 1000;

/** Annonce un fichier et donne les adresses où le navigateur doit l'envoyer. */
export async function announceFile(input: NewFile) {
  const format = formats[input.extension];
  if (!format) throw new FileError('Ce type de fichier n’est pas accepté.');
  if (input.size > maxBytes[format.kind]) throw new FileError('Ce fichier est trop lourd.');

  const id = randomBytes(12).toString('hex');
  const name = withoutExtension(input.name).slice(0, 160);
  const slug = toSlug(name, 'fichier');
  const path = `${slug}.${input.extension}`;
  const preview = input.previewExtension && `${slug}-mini.${input.previewExtension}`;
  const { size, width, height, duration, tone } = input;

  await prisma.file.create({
    data: { id, kind: format.kind, name, path, type: format.type, size, width, height, duration, tone, preview },
  });
  const [main, small] = await Promise.all([signUpload(`${id}/${path}`), preview ? signUpload(`${id}/${preview}`) : null]);
  return { id, main, preview: small };
}

const signatures: Record<string, (bytes: Uint8Array) => boolean> = (() => {
  const text = (value: string, at = 0) => (bytes: Uint8Array) =>
    Array.from(value).every((char, index) => bytes[at + index] === char.charCodeAt(0));
  const raw = (...values: number[]) => (bytes: Uint8Array) => values.every((value, index) => bytes[index] === value);
  const zip = raw(0x50, 0x4b, 0x03, 0x04);
  const oldOffice = raw(0xd0, 0xcf, 0x11, 0xe0);
  const iso = text('ftyp', 4);
  return {
    webp: (bytes) => text('RIFF')(bytes) && text('WEBP', 8)(bytes),
    jpg: raw(0xff, 0xd8, 0xff),
    mp4: iso,
    m4a: iso,
    webm: raw(0x1a, 0x45, 0xdf, 0xa3),
    mp3: (bytes) => text('ID3')(bytes) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0),
    ogg: text('OggS'),
    pdf: (bytes) => Buffer.from(bytes).toString('latin1').includes('%PDF-'),
    doc: oldOffice,
    xls: oldOffice,
    ppt: oldOffice,
    docx: zip,
    xlsx: zip,
    pptx: zip,
    odt: zip,
    txt: (bytes) => !bytes.includes(0),
  };
})();

/** Le contenu correspond-il à l'extension ? Un fichier renommé ne passe pas. */
async function matches(key: string): Promise<boolean> {
  const start = await readObject(key, 'bytes=0-1023');
  if (!start) return false;
  return signatures[key.slice(key.lastIndexOf('.') + 1)](new Uint8Array(await start.arrayBuffer()));
}

/** Vérifie ce qui est arrivé. Le fichier n'est utilisable qu'après cette étape. */
export async function confirmFile(id: string): Promise<File> {
  const file = await prisma.file.findUnique({ where: { id } });
  if (!file) throw new FileError('L’envoi a été interrompu. Recommencez.');
  if (file.ready) return file;

  const size = await objectSize(`${id}/${file.path}`);
  if (size === null) throw new FileError('Le fichier n’est pas arrivé en entier. Recommencez.');
  const preview = file.preview ? await objectSize(`${id}/${file.preview}`) : null;

  const accepted =
    size > 0 &&
    size <= maxBytes[file.kind as FileKind] &&
    (preview ?? 0) <= maxBytes.image &&
    (await matches(`${id}/${file.path}`)) &&
    (!preview || (await matches(`${id}/${file.preview}`)));
  if (!accepted) {
    await deleteFiles([id]);
    throw new FileError('Ce fichier est abîmé ou ne correspond pas à son nom. Essayez avec un autre.');
  }
  return prisma.file.update({ where: { id }, data: { ready: true, size, preview: preview ? file.preview : null } });
}

/** Supprime des fichiers du stockage, de la base et du cache de Vercel. */
export async function deleteFiles(ids: string[]): Promise<void> {
  const files = await prisma.file.findMany({ where: { id: { in: ids } }, select: { id: true, path: true, preview: true } });
  for (const { id, path, preview } of files) {
    await Promise.all([deleteObject(`${id}/${path}`), preview ? deleteObject(`${id}/${preview}`) : null]);
    await prisma.file.delete({ where: { id } });
    await dangerouslyDeleteByTag(`fichier-${id}`).catch((error) => console.error('Cache non purgé', error));
  }
}

/** Retire les envois jamais terminés, par exemple quand le téléphone a perdu le réseau. */
export async function forgetUnfinished(): Promise<void> {
  const stale = await prisma.file.findMany({
    where: { ready: false, createdAt: { lt: new Date(Date.now() - DAY) } },
    select: { id: true },
    take: 20,
  });
  if (stale.length > 0) await deleteFiles(stale.map(({ id }) => id));
}
