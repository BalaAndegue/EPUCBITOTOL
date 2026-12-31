import 'server-only';
import { redirect } from 'next/navigation';
import type { Prisma } from '@prisma/client';
import { currentUsername } from '@/lib/admin-account';
import { sections, type SectionSlug } from '@/lib/admin-sections';
import { tables } from '@/lib/admin-tables';
import { toAttachedFiles } from '@/lib/content';
import { formatDate, formatDateTime, formatShortDate, formatTime, startOfToday } from '@/lib/dates';
import { STORAGE_LIMIT, toFileInfo, type AttachedFile, type FileInfo, type FileKind } from '@/lib/files';
import { getMailAccount } from '@/lib/mailer';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/require-admin';
import type { RichNode } from '@/lib/rich-text';
import { getSetting } from '@/lib/settings';
import { slugFor } from '@/lib/slug';

async function guard(): Promise<void> {
  if (!(await isAdmin())) redirect('/fr/admin/login');
}

export type Row = {
  id: string;
  heading: string;
  meta: string;
  excerpt?: string;
  tag?: { label: string; tone: 'urgent' | 'soft' | 'muted' };
  /** null : ce contenu n'a pas de brouillon. */
  published: boolean | null;
  thumb: string | null;
  /** Page du site où il apparaît. */
  href: string | null;
};

export type Values = Record<string, string | boolean | RichNode | null>;
export type Item = { id: string; values: Values; files: AttachedFile[]; published: boolean };

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

const cover = {
  files: {
    where: { file: { kind: { in: ['image', 'video'] } } },
    orderBy: { position: 'asc' },
    take: 1,
    include: { file: true },
  },
} satisfies { files: Prisma.AttachmentFindManyArgs };

const thumbOf = (rows: Parameters<typeof toAttachedFiles>[0]) => {
  const [first] = toAttachedFiles(rows);
  return first ? first.previewUrl ?? (first.kind === 'image' ? first.url : null) : null;
};

const kindNames: [FileKind, string, string][] = [
  ['image', 'photo', 'photos'],
  ['video', 'vidéo', 'vidéos'],
  ['audio', 'enregistrement', 'enregistrements'],
  ['document', 'document', 'documents'],
];

/** « 12 photos, 2 vidéos » */
const countFiles = (files: { file: { kind: string } }[]) =>
  kindNames
    .map(([kind, one, many]) => {
      const count = files.filter(({ file }) => file.kind === kind).length;
      return count > 0 ? `${count} ${count > 1 ? many : one}` : '';
    })
    .filter(Boolean)
    .join(', ');

const join = (...parts: (string | null | false)[]) => parts.filter(Boolean).join(' · ');

const lists: Record<SectionSlug, () => Promise<Row[]>> = {
  async activities() {
    const rows = await prisma.album.findMany({
      orderBy: [{ date: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
      include: { files: { orderBy: { position: 'asc' }, include: { file: true } } },
    });
    return rows.map((row) => ({
      id: row.id,
      heading: row.title,
      meta: join(row.date && formatDate(row.date, 'fr'), countFiles(row.files) || 'Aucune photo'),
      published: row.published,
      thumb: thumbOf(row.files.slice(0, 1)),
      href: `/fr/activities/${slugFor(row)}`,
    }));
  },

  async announcements() {
    const rows = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' }, include: cover });
    return rows.map((row) => ({
      id: row.id,
      heading: row.title,
      meta: `Écrite le ${formatDate(row.createdAt, 'fr')}`,
      excerpt: row.content,
      tag: row.isUrgent ? { label: 'Urgent', tone: 'urgent' } : undefined,
      published: row.published,
      thumb: thumbOf(row.files),
      href: `/fr/announcements#${row.id}`,
    }));
  },

  /** À venir d'abord, puis les événements passés du plus récent au plus ancien. */
  async events() {
    const rows = await prisma.event.findMany({ orderBy: { date: 'desc' }, include: cover });
    const today = startOfToday();
    const upcoming = rows.filter((row) => row.date >= today).reverse();
    const past = rows.filter((row) => row.date < today);
    return [...upcoming, ...past].map((row) => ({
      id: row.id,
      heading: row.title,
      meta: join(`${formatDate(row.date, 'fr')} à ${formatTime(row.time, 'fr')}`, row.location),
      tag: row.date < today ? { label: 'Passé', tone: 'muted' } : undefined,
      published: row.published,
      thumb: thumbOf(row.files),
      href: row.date < today ? null : '/fr/activities#evenements',
    }));
  },

  async lessons() {
    const rows = await prisma.lesson.findMany({
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      include: { files: { orderBy: { position: 'asc' }, include: { file: true } } },
    });
    return rows.map((row) => ({
      id: row.id,
      heading: row.title,
      meta: join(formatDate(row.date, 'fr'), row.verse, countFiles(row.files), !row.body && 'sans texte à lire'),
      published: row.published,
      thumb: thumbOf(row.files.filter(({ file }) => file.kind === 'image').slice(0, 1)),
      href: `/fr/sunday-school/${slugFor(row)}`,
    }));
  },

  async messages() {
    const rows = await prisma.sermon.findMany({ orderBy: [{ date: 'desc' }, { createdAt: 'desc' }], include: cover });
    return rows.map((row) => ({
      id: row.id,
      heading: row.title,
      meta: join(row.preacher, formatDate(row.date, 'fr'), row.verses),
      published: row.published,
      thumb: thumbOf(row.files),
      href: `/fr/messages#${row.id}`,
    }));
  },

  async departments() {
    const rows = await prisma.department.findMany({ orderBy: { name: 'asc' }, include: cover });
    return rows.map((row) => ({
      id: row.id,
      heading: row.name,
      meta: row.leader ? `Responsable : ${row.leader}` : 'Aucun responsable indiqué',
      published: null,
      thumb: thumbOf(row.files),
      href: '/fr/activities#departements',
    }));
  },

  async testimonials() {
    const rows = await prisma.testimonial.findMany({ orderBy: [{ isApproved: 'asc' }, { createdAt: 'desc' }] });
    return rows.map((row) => ({
      id: row.id,
      heading: row.name,
      meta: join(row.role, `Reçu le ${formatDate(row.createdAt, 'fr')}`),
      excerpt: row.content,
      published: row.isApproved,
      thumb: null,
      href: '/fr#temoignages',
    }));
  },
};

export async function listItems(slug: SectionSlug): Promise<Row[]> {
  await guard();
  return lists[slug]();
}

/** Un contenu complet, prêt pour le formulaire. */
export async function getItem(slug: SectionSlug, id: string): Promise<Item | null> {
  await guard();
  const { table, owner, visible } = tables[slug];
  const row = await table.findUnique({
    where: { id },
    include: owner ? { files: { orderBy: { position: 'asc' }, include: { file: true } } } : undefined,
  });
  if (!row) return null;

  const { fields, english } = sections[slug];
  const values = Object.fromEntries(
    [...fields, ...english]
      .filter((field) => field.type !== 'files')
      .map(({ name, type }) => {
        const value = row[name];
        if (value instanceof Date) return [name, isoDay(value)];
        return [name, type === 'richtext' ? value ?? null : type === 'checkbox' ? Boolean(value) : value ?? ''];
      })
  );
  return { id, values, files: owner ? toAttachedFiles(row.files) : [], published: visible ? Boolean(row[visible]) : true };
}

export async function getDashboard() {
  await guard();
  const [albums, announcements, events, lessons, sermons, departments, testimonials, pending, subscribers, unread, stored] =
    await Promise.all([
      prisma.album.count({ where: { published: true } }),
      prisma.announcement.count({ where: { published: true } }),
      prisma.event.count({ where: { published: true, date: { gte: startOfToday() } } }),
      prisma.lesson.count({ where: { published: true } }),
      prisma.sermon.count({ where: { published: true } }),
      prisma.department.count(),
      prisma.testimonial.count({ where: { isApproved: true } }),
      prisma.testimonial.count({ where: { isApproved: false } }),
      prisma.subscriber.count(),
      prisma.message.count({ where: { readAt: null } }),
      prisma.file.count({ where: { ready: true } }),
    ]);
  return { albums, announcements, events, lessons, sermons, departments, testimonials, pending, subscribers, unread, stored };
}

/** Ce qui attend une action, affiché dans le menu. */
export async function getPendingWork(): Promise<{ inbox: number; testimonials: number }> {
  await guard();
  try {
    const [inbox, testimonials] = await Promise.all([
      prisma.message.count({ where: { readAt: null } }),
      prisma.testimonial.count({ where: { isApproved: false } }),
    ]);
    return { inbox, testimonials };
  } catch {
    return { inbox: 0, testimonials: 0 };
  }
}

export async function listMessages() {
  await guard();
  const rows = await prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 300 });
  return rows.map(({ id, name, email, message, readAt, createdAt }) => ({
    id,
    name,
    email,
    message,
    read: readAt !== null,
    date: formatDateTime(createdAt, 'fr'),
  }));
}

export async function listSubscribers() {
  await guard();
  return prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' } });
}

/* Fichiers */

export type LibraryFile = FileInfo & { date: string; uses: { title: string; href: string }[] };
export type LibraryPage = { files: LibraryFile[]; next: string | null };
export type LibraryQuery = { kinds?: FileKind[]; search?: string; unused?: boolean; after?: string };

const PAGE_SIZE = 48;
const titled = { select: { id: true, title: true } } as const;

/** Les fichiers envoyés, du plus récent au plus ancien, avec les contenus qui s'en servent. */
export async function listFiles({ kinds, search, unused, after }: LibraryQuery): Promise<LibraryPage> {
  const rows = await prisma.file.findMany({
    where: {
      ready: true,
      kind: kinds && kinds.length > 0 ? { in: kinds } : undefined,
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
      uses: unused ? { none: {} } : undefined,
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1,
    ...(after && { cursor: { id: after }, skip: 1 }),
    include: {
      uses: {
        include: {
          album: titled,
          announcement: titled,
          event: titled,
          sermon: titled,
          lesson: titled,
          department: { select: { id: true, name: true } },
        },
      },
    },
  });
  const page = rows.slice(0, PAGE_SIZE);
  return {
    files: page.map(({ uses, ...row }) => ({
      ...toFileInfo(row),
      date: formatShortDate(row.createdAt),
      uses: uses.flatMap(({ album, announcement, event, sermon, lesson, department }) => {
        const owners: [SectionSlug, { id: string; title: string } | null][] = [
          ['activities', album],
          ['announcements', announcement],
          ['events', event],
          ['messages', sermon],
          ['lessons', lesson],
          ['departments', department && { id: department.id, title: department.name }],
        ];
        return owners.flatMap(([slug, owner]) => (owner ? [{ title: owner.title, href: `/fr/admin/${slug}/${owner.id}` }] : []));
      }),
    })),
    next: rows.length > PAGE_SIZE ? page[page.length - 1].id : null,
  };
}

export async function getStorageUse(): Promise<{ bytes: number; count: number; unused: number; limit: number }> {
  await guard();
  const [total, unused] = await Promise.all([
    prisma.file.aggregate({ where: { ready: true }, _sum: { size: true }, _count: true }),
    prisma.file.count({ where: { ready: true, uses: { none: {} } } }),
  ]);
  return { bytes: total._sum.size ?? 0, count: total._count, unused, limit: STORAGE_LIMIT };
}

/** Ce que la page des réglages affiche. Les mots de passe ne sortent jamais du serveur. */
export async function getSettingsSummary() {
  await guard();
  const [account, saved, username] = await Promise.all([getMailAccount(), getSetting('mail'), currentUsername()]);
  const mail = account && { host: account.host, port: account.port, user: account.user, to: account.to };
  return { mail, mailFromSettings: saved !== null, username };
}
