import 'server-only';
import { prisma } from '@/lib/prisma';
import { startOfToday } from '@/lib/dates';
import { coverUrl } from '@/lib/media';

/**
 * Lectures publiques. Chaque fonction renvoie null si la base est injoignable :
 * la page peut alors le dire au lieu d'annoncer à tort « aucun contenu ».
 */
async function attempt<T>(label: string, query: () => Promise<T>): Promise<T | null> {
  try {
    return await query();
  } catch (error) {
    console.error(`Lecture impossible (${label})`, error);
    return null;
  }
}

const withId = { select: { id: true } } as const;

/** Les images sont stockées en base : on ne charge que l'information de leur présence. */
function attachCovers<T extends { id: string; updatedAt: Date }>(
  kind: 'event' | 'announcement' | 'department',
  rows: T[],
  covered: { id: string }[]
) {
  const ids = new Set(covered.map((row) => row.id));
  return rows.map((row) => ({ ...row, cover: ids.has(row.id) ? coverUrl(kind, row) : null }));
}

const eventFields = {
  id: true,
  title: true,
  title_en: true,
  description: true,
  description_en: true,
  date: true,
  time: true,
  location: true,
  updatedAt: true,
} as const;

export type EventItem = NonNullable<Awaited<ReturnType<typeof getUpcomingEvents>>>[number];

export function getUpcomingEvents(limit: number) {
  return attempt('événements', async () => {
    const rows = await prisma.event.findMany({
      where: { date: { gte: startOfToday() } },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
      take: limit,
      select: eventFields,
    });
    const covered = await prisma.event.findMany({
      where: { id: { in: rows.map((r) => r.id) }, coverImage: { not: null } },
      ...withId,
    });
    return attachCovers('event', rows, covered);
  });
}

export type AnnouncementItem = NonNullable<Awaited<ReturnType<typeof getAnnouncements>>>[number];

export function getAnnouncements(limit: number) {
  return attempt('annonces', async () => {
    const rows = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        title_en: true,
        content: true,
        content_en: true,
        isUrgent: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    const covered = await prisma.announcement.findMany({
      where: { id: { in: rows.map((r) => r.id) }, coverImage: { not: null } },
      ...withId,
    });
    return attachCovers('announcement', rows, covered);
  });
}

export function getDepartments() {
  return attempt('départements', async () => {
    const rows = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, leader: true, updatedAt: true },
    });
    const covered = await prisma.department.findMany({ where: { coverImage: { not: null } }, ...withId });
    return attachCovers('department', rows, covered);
  });
}

export function getTestimonials(limit: number) {
  return attempt('témoignages', () =>
    prisma.testimonial.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { id: true, name: true, role: true, content: true, content_en: true },
    })
  );
}

export type SermonItem = NonNullable<Awaited<ReturnType<typeof getSermons>>>[number];

export function getSermons(limit?: number) {
  return attempt('prédications', () =>
    prisma.sermon.findMany({
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      select: {
        id: true,
        title: true,
        title_en: true,
        preacher: true,
        date: true,
        verses: true,
        verses_en: true,
        description: true,
        description_en: true,
        videoUrl: true,
        audioUrl: true,
      },
    })
  );
}

export function getContentCounts() {
  return attempt('compteurs', async () => {
    const [events, sermons, announcements] = await Promise.all([
      prisma.event.count({ where: { date: { gte: startOfToday() } } }),
      prisma.sermon.count(),
      prisma.announcement.count(),
    ]);
    return { events, sermons, announcements };
  });
}
