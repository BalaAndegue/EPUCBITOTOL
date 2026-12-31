'use server';

import { revalidateTag } from 'next/cache';
import { ZodError } from 'zod';
import { isSection } from '@/lib/admin-sections';
import { tables } from '@/lib/admin-tables';
import { CONTENT_TAG } from '@/lib/content';
import { deleteFiles } from '@/lib/file-store';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/require-admin';
import { filesInput } from '@/lib/validation';

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Vérifie la session, exécute l'action, puis fait relire les contenus au site. */
async function run(action: () => Promise<unknown>): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous : votre texte est gardé sur cet appareil.' };
  try {
    await action();
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, error: error.issues[0].message };
    if ((error as { code?: string }).code === 'P2025') {
      return { ok: false, error: 'Cet élément n’existe plus. Revenez à la liste.' };
    }
    console.error('Action d’administration refusée', error);
    return { ok: false, error: 'L’enregistrement a échoué. Réessayez dans quelques minutes.' };
  }
  revalidateTag(CONTENT_TAG);
  return { ok: true };
}

function tableFor(slug: string) {
  if (!isSection(slug)) throw new Error(`Rubrique inconnue : ${slug}`);
  return tables[slug];
}

type Input = { values: unknown; files: unknown; published: boolean };

export async function saveItem(slug: string, id: string | null, input: Input): Promise<ActionResult> {
  return run(async () => {
    const { table, input: schema, owner, visible } = tableFor(slug);
    const data = { ...schema.parse(input.values), ...(visible && { [visible]: Boolean(input.published) }) };
    if (!owner) {
      await (id ? table.update({ where: { id }, data }) : table.create({ data, select: { id: true } }));
      return;
    }

    const wanted = filesInput.parse(input.files);
    const known = await prisma.file.findMany({
      where: { id: { in: wanted.map((file) => file.id) }, ready: true },
      select: { id: true },
    });
    const existing = new Set(known.map((file) => file.id));
    const rows = wanted
      .filter((file) => existing.has(file.id))
      .map(({ id: fileId, ...rest }, position) => ({ fileId, position, ...rest }));
    const files = { createMany: { data: rows } };

    if (!id) await table.create({ data: { ...data, files }, select: { id: true } });
    else {
      await prisma.$transaction([
        prisma.attachment.deleteMany({ where: { [owner]: id } }),
        table.update({ where: { id }, data: { ...data, files } }),
      ]);
    }
  });
}

export async function publishItem(slug: string, id: string, published: boolean): Promise<ActionResult> {
  return run(async () => {
    const { table, visible } = tableFor(slug);
    if (visible) await table.update({ where: { id }, data: { [visible]: Boolean(published) } });
  });
}

/** withFiles : supprime aussi les fichiers qui ne servent à aucun autre contenu. */
export async function removeItem(slug: string, id: string, withFiles: boolean): Promise<ActionResult> {
  return run(async () => {
    const { table, owner } = tableFor(slug);
    const attached =
      owner && withFiles ? await prisma.attachment.findMany({ where: { [owner]: id }, select: { fileId: true } }) : [];
    await table.delete({ where: { id } });
    if (attached.length === 0) return;

    const orphans = await prisma.file.findMany({
      where: { id: { in: attached.map(({ fileId }) => fileId) }, uses: { none: {} } },
      select: { id: true },
    });
    await deleteFiles(orphans.map((file) => file.id));
  });
}

export async function markMessage(id: string, read: boolean): Promise<ActionResult> {
  return run(() => prisma.message.update({ where: { id }, data: { readAt: read ? new Date() : null } }));
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  return run(() => prisma.message.delete({ where: { id } }));
}

export async function deleteSubscriber(id: string): Promise<ActionResult> {
  return run(() => prisma.subscriber.delete({ where: { id } }));
}

export async function renameFile(id: string, name: string): Promise<ActionResult> {
  return run(async () => {
    const wanted = String(name).trim().slice(0, 160);
    if (wanted) await prisma.file.update({ where: { id }, data: { name: wanted } });
  });
}

export async function removeFiles(ids: string[]): Promise<ActionResult> {
  return run(() => deleteFiles(ids.map(String).slice(0, 200)));
}
