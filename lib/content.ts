import 'server-only';
import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { startOfToday } from '@/lib/dates';
import { toFileInfo, type AttachedFile } from '@/lib/files';
import { prisma } from '@/lib/prisma';
import type { RichNode } from '@/lib/rich-text';

/** À vider (revalidateTag) après chaque publication. */
export const CONTENT_TAG = 'contenu';

const version = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local';
const reviveDates = (key: string, value: unknown) =>
  value !== null && (key === 'date' || key === 'createdAt') ? new Date(value as string) : value;

/**
 * Lectures publiques. Le résultat est gardé une heure par l'hébergeur : les pages s'affichent vite et la base peut
 * dormir. Renvoie null si la base est injoignable, pour que la page le dise au lieu d'annoncer « aucun contenu ».
 */
function publicQuery<A extends (string | number)[], T>(name: string, query: (...args: A) => Promise<T>) {
  const read = unstable_cache(async (args: A) => JSON.stringify(await query(...args)), [version, name], {
    tags: [CONTENT_TAG],
    revalidate: 3600,
  });
  return async (...args: A): Promise<T | null> => {
    try {
      return JSON.parse(await read(args), reviveDates) as T;
    } catch (error) {
      console.error(`Lecture impossible (${name})`, error);
      return null;
    }
  };
}

type Item<Q extends (...args: any[]) => Promise<any>> = NonNullable<Awaited<ReturnType<Q>>>[number];

const byPosition = { orderBy: { position: 'asc' }, include: { file: true } } satisfies Prisma.AttachmentFindManyArgs;
const published = { published: true };

type AttachmentRow = Prisma.AttachmentGetPayload<{ include: { file: true } }>;

export const toAttachedFiles = (rows: AttachmentRow[]): AttachedFile[] =>
  rows.map(({ file, caption, lang }) => ({ ...toFileInfo(file), caption, lang }));

/* Activités en images */

const albumOrder = [{ date: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }] satisfies Prisma.AlbumOrderByWithRelationInput[];

/** Les activités avec leurs premières photos seulement. */
export const getAlbums = publicQuery('activites', async () => {
  const [rows, videos] = await Promise.all([
    prisma.album.findMany({
      where: published,
      orderBy: albumOrder,
      include: { files: { ...byPosition, take: 6 }, _count: { select: { files: true } } },
    }),
    prisma.attachment.findMany({ where: { album: published, file: { kind: 'video' } }, select: { albumId: true } }),
  ]);
  return rows.map(({ id, title, title_en, date, files, _count }) => ({
    id,
    title,
    title_en,
    date,
    files: toAttachedFiles(files),
    count: _count.files,
    videos: videos.filter(({ albumId }) => albumId === id).length,
  }));
});
export type AlbumItem = Item<typeof getAlbums>;

export const getAlbum = publicQuery('activite', async (id: string) => {
  const row = await prisma.album.findFirst({ where: { id, ...published }, include: { files: byPosition } });
  if (!row) return { album: null };
  const { title, title_en, description, description_en, date } = row;
  return { album: { id, title, title_en, description, description_en, date, files: toAttachedFiles(row.files) } };
});

/* Leçons de l'école du dimanche */

export const getLessons = publicQuery('lecons', async () => {
  const rows = await prisma.lesson.findMany({
    where: published,
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    select: {
      ...{ id: true, title: true, title_en: true, date: true, verse: true, verse_en: true, summary: true, summary_en: true },
      files: byPosition,
    },
  });
  return rows.map(({ id, title, title_en, date, verse, verse_en, summary, summary_en, files }) => ({
    id,
    title,
    title_en,
    date,
    verse,
    verse_en,
    summary,
    summary_en,
    files: toAttachedFiles(files),
  }));
});
export type LessonItem = Item<typeof getLessons>;

export const getLesson = publicQuery('lecon', async (id: string) => {
  const row = await prisma.lesson.findFirst({ where: { id, ...published }, include: { files: byPosition } });
  if (!row) return { lesson: null };
  const { title, title_en, date, verse, verse_en, summary, summary_en } = row;
  return {
    lesson: {
      ...{ id, title, title_en, date, verse, verse_en, summary, summary_en },
      body: row.body as RichNode | null,
      body_en: row.body_en as RichNode | null,
      files: toAttachedFiles(row.files),
    },
  };
});

/* Événements, annonces, prédications, départements, témoignages */

const nextEvents = publicQuery('evenements', async () => {
  const rows = await prisma.event.findMany({
    where: { ...published, date: { gte: startOfToday() } },
    orderBy: [{ date: 'asc' }, { time: 'asc' }],
    take: 30,
    include: { files: byPosition },
  });
  return rows.map(({ id, title, title_en, description, description_en, date, time, location, files }) => ({
    ...{ id, title, title_en, description, description_en, date, time, location },
    files: toAttachedFiles(files),
  }));
});
export type EventItem = Item<typeof nextEvents>;

/** La liste gardée en mémoire peut dater d'hier : on retire ici les événements passés entre-temps. */
export async function getUpcomingEvents(limit: number): Promise<EventItem[] | null> {
  const today = startOfToday();
  return (await nextEvents())?.filter((event) => event.date >= today).slice(0, limit) ?? null;
}

export const getAnnouncements = publicQuery('annonces', async (limit: number) => {
  const rows = await prisma.announcement.findMany({
    where: published,
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { files: byPosition },
  });
  return rows.map(({ id, title, title_en, content, content_en, isUrgent, createdAt, files }) => ({
    ...{ id, title, title_en, content, content_en, isUrgent, createdAt },
    files: toAttachedFiles(files),
  }));
});
export type AnnouncementItem = Item<typeof getAnnouncements>;

export const getSermons = publicQuery('predications', async (limit: number) => {
  const rows = await prisma.sermon.findMany({
    where: published,
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    take: limit,
    include: { files: byPosition },
  });
  return rows.map(({ files, createdAt, updatedAt, published: _, ...values }) => ({ ...values, files: toAttachedFiles(files) }));
});
export type SermonItem = Item<typeof getSermons>;

export const getDepartments = publicQuery('departements', async () => {
  const rows = await prisma.department.findMany({ orderBy: { name: 'asc' }, include: { files: byPosition } });
  return rows.map(({ id, name, name_en, description, description_en, leader, files }) => ({
    ...{ id, name, name_en, description, description_en, leader },
    files: toAttachedFiles(files),
  }));
});

export const getTestimonials = publicQuery('temoignages', (limit: number) =>
  prisma.testimonial.findMany({
    where: { isApproved: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, name: true, role: true, content: true, content_en: true },
  })
);
