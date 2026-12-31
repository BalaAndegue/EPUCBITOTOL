'use server';

import { ZodError } from 'zod';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/require-admin';
import { announcementInput, departmentInput, eventInput, sermonInput, testimonialInput } from '@/lib/validation';

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Vérifie la session, puis exécute l'action. Les pages qui lisent la base sont rendues à chaque visite :
 * il n'y a aucun cache à vider.
 */
async function run(action: () => Promise<unknown>): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous.' };
  try {
    await action();
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, error: error.issues[0].message };
    if ((error as { code?: string }).code === 'P2025') {
      return { ok: false, error: 'Cet élément n’existe plus. Rechargez la page.' };
    }
    console.error('Action d’administration refusée', error);
    return { ok: false, error: 'L’enregistrement a échoué. Réessayez dans quelques minutes.' };
  }
  return { ok: true };
}

export async function saveEvent(id: string | null, values: unknown) {
  return run(async () => {
    const data = eventInput.parse(values);
    await (id ? prisma.event.update({ where: { id }, data }) : prisma.event.create({ data }));
  });
}

export async function deleteEvent(id: string) {
  return run(() => prisma.event.delete({ where: { id } }));
}

export async function saveAnnouncement(id: string | null, values: unknown) {
  return run(async () => {
    const data = announcementInput.parse(values);
    await (id ? prisma.announcement.update({ where: { id }, data }) : prisma.announcement.create({ data }));
  });
}

export async function deleteAnnouncement(id: string) {
  return run(() => prisma.announcement.delete({ where: { id } }));
}

export async function saveDepartment(id: string | null, values: unknown) {
  return run(async () => {
    const data = departmentInput.parse(values);
    await (id ? prisma.department.update({ where: { id }, data }) : prisma.department.create({ data }));
  });
}

export async function deleteDepartment(id: string) {
  return run(() => prisma.department.delete({ where: { id } }));
}

export async function saveSermon(id: string | null, values: unknown) {
  return run(async () => {
    const data = sermonInput.parse(values);
    await (id ? prisma.sermon.update({ where: { id }, data }) : prisma.sermon.create({ data }));
  });
}

export async function deleteSermon(id: string) {
  return run(() => prisma.sermon.delete({ where: { id } }));
}

/** Un témoignage saisi par l'administration est publié aussitôt. */
export async function saveTestimonial(id: string | null, values: unknown) {
  return run(async () => {
    const data = testimonialInput.parse(values);
    await (id
      ? prisma.testimonial.update({ where: { id }, data })
      : prisma.testimonial.create({ data: { ...data, isApproved: true } }));
  });
}

export async function publishTestimonial(id: string, isApproved: boolean) {
  return run(() => prisma.testimonial.update({ where: { id }, data: { isApproved: Boolean(isApproved) } }));
}

export async function deleteTestimonial(id: string) {
  return run(() => prisma.testimonial.delete({ where: { id } }));
}

export async function deleteSubscriber(id: string) {
  return run(() => prisma.subscriber.delete({ where: { id } }));
}
