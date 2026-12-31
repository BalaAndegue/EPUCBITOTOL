import 'server-only';
import type { ZodType } from 'zod';
import type { SectionSlug } from '@/lib/admin-sections';
import { prisma } from '@/lib/prisma';
import {
  albumInput,
  announcementInput,
  departmentInput,
  eventInput,
  lessonInput,
  sermonInput,
  testimonialInput,
} from '@/lib/validation';

type Table = {
  create: (args: { data: object; select: { id: true } }) => Promise<{ id: string }>;
  update: (args: { where: { id: string }; data: object }) => any;
  delete: (args: { where: { id: string } }) => Promise<unknown>;
  findUnique: (args: { where: { id: string }; include?: object }) => Promise<Record<string, any> | null>;
};

type Entry = {
  table: Table;
  input: ZodType<Record<string, unknown>>;
  /** Colonne de Attachment qui rattache les fichiers à ce contenu. */
  owner: string | null;
  /** Colonne qui dit si le contenu est visible sur le site. */
  visible: 'published' | 'isApproved' | null;
};

const table = (delegate: unknown) => delegate as Table;

export const tables: Record<SectionSlug, Entry> = {
  activities: { table: table(prisma.album), input: albumInput, owner: 'albumId', visible: 'published' },
  announcements: { table: table(prisma.announcement), input: announcementInput, owner: 'announcementId', visible: 'published' },
  events: { table: table(prisma.event), input: eventInput, owner: 'eventId', visible: 'published' },
  lessons: { table: table(prisma.lesson), input: lessonInput, owner: 'lessonId', visible: 'published' },
  messages: { table: table(prisma.sermon), input: sermonInput, owner: 'sermonId', visible: 'published' },
  departments: { table: table(prisma.department), input: departmentInput, owner: 'departmentId', visible: null },
  testimonials: { table: table(prisma.testimonial), input: testimonialInput, owner: null, visible: 'isApproved' },
};
