import 'server-only';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatDate, formatTime, startOfToday } from '@/lib/dates';
import { coverUrl } from '@/lib/media';
import { isAdmin } from '@/lib/require-admin';
import type { Row } from '@/components/admin/CollectionManager';

async function guard(): Promise<void> {
  if (!(await isAdmin())) redirect('/fr/admin/login');
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const present = (values: Record<string, string | boolean | null>) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value ?? '']));

const covered = { where: { coverImage: { not: null } }, select: { id: true } } as const;
const idSet = (rows: { id: string }[]) => new Set(rows.map(({ id }) => id));

/** À venir d'abord, puis les événements passés du plus récent au plus ancien. */
export async function listEvents(): Promise<Row[]> {
  await guard();
  const [rows, covers] = await Promise.all([
    prisma.event.findMany({
      orderBy: { date: 'desc' },
      select: {
        id: true,
        title: true,
        title_en: true,
        description: true,
        description_en: true,
        date: true,
        time: true,
        location: true,
        updatedAt: true,
      },
    }),
    prisma.event.findMany(covered).then(idSet),
  ]);
  const today = startOfToday();
  const upcoming = rows.filter((row) => row.date >= today).reverse();
  const past = rows.filter((row) => row.date < today);

  return [...upcoming, ...past].map(({ id, date, updatedAt, ...values }) => ({
    id,
    heading: values.title,
    meta: [`${formatDate(date, 'fr')} à ${formatTime(values.time, 'fr')}`, values.location].filter(Boolean).join(', '),
    tag: date < today ? { label: 'Passé', tone: 'muted' } : undefined,
    cover: covers.has(id) ? coverUrl('event', { id, updatedAt }) : null,
    values: { ...present(values), date: isoDay(date) },
  }));
}

export async function listAnnouncements(): Promise<Row[]> {
  await guard();
  const [rows, covers] = await Promise.all([
    prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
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
    }),
    prisma.announcement.findMany(covered).then(idSet),
  ]);
  return rows.map(({ id, createdAt, updatedAt, ...values }) => ({
    id,
    heading: values.title,
    meta: `Publiée le ${formatDate(createdAt, 'fr')}`,
    tag: values.isUrgent ? { label: 'Urgent', tone: 'urgent' } : undefined,
    cover: covers.has(id) ? coverUrl('announcement', { id, updatedAt }) : null,
    values: present(values),
  }));
}

export async function listDepartments(): Promise<Row[]> {
  await guard();
  const [rows, covers] = await Promise.all([
    prisma.department.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, leader: true, updatedAt: true },
    }),
    prisma.department.findMany(covered).then(idSet),
  ]);
  return rows.map(({ id, updatedAt, ...values }) => ({
    id,
    heading: values.name,
    meta: values.leader ? `Responsable : ${values.leader}` : 'Aucun responsable indiqué',
    cover: covers.has(id) ? coverUrl('department', { id, updatedAt }) : null,
    values: present(values),
  }));
}

export async function listSermons(): Promise<Row[]> {
  await guard();
  const rows = await prisma.sermon.findMany({ orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] });
  return rows.map(({ id, date, createdAt, updatedAt, ...values }) => ({
    id,
    heading: values.title,
    meta: `${values.preacher}, ${formatDate(date, 'fr')}`,
    values: { ...present(values), date: isoDay(date) },
  }));
}

export async function listTestimonials(): Promise<Row[]> {
  await guard();
  const rows = await prisma.testimonial.findMany({
    orderBy: [{ isApproved: 'asc' }, { createdAt: 'desc' }],
    select: { id: true, name: true, role: true, content: true, content_en: true, isApproved: true, createdAt: true },
  });
  return rows.map(({ id, isApproved, createdAt, ...values }) => ({
    id,
    heading: values.name,
    meta: `Reçu le ${formatDate(createdAt, 'fr')}`,
    excerpt: values.content,
    tag: isApproved ? { label: 'Publié', tone: 'soft' } : { label: 'À relire', tone: 'urgent' },
    published: isApproved,
    values: present(values),
  }));
}

export async function listSubscribers() {
  await guard();
  return prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function getDashboard() {
  await guard();
  const today = startOfToday();
  const [upcomingEvents, announcements, sermons, departments, testimonials, pending, subscribers] = await Promise.all([
    prisma.event.count({ where: { date: { gte: today } } }),
    prisma.announcement.count(),
    prisma.sermon.count(),
    prisma.department.count(),
    prisma.testimonial.count({ where: { isApproved: true } }),
    prisma.testimonial.count({ where: { isApproved: false } }),
    prisma.subscriber.count(),
  ]);
  return { upcomingEvents, announcements, sermons, departments, testimonials, pending, subscribers };
}
