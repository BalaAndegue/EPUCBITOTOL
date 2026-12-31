import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listFiles } from '@/lib/admin-content';
import { announceFile, FileError, forgetUnfinished } from '@/lib/file-store';
import { fileKinds } from '@/lib/files';
import { isAdmin } from '@/lib/require-admin';
import { isStorageReady } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const EXPIRED = 'Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez.';

const pixels = z.number().int().min(1).max(20000).nullable();
const announced = z.object({
  name: z.string().trim().min(1).max(300),
  extension: z.string().regex(/^[a-z0-9]{2,5}$/),
  size: z.number().int().positive(),
  width: pixels,
  height: pixels,
  duration: z.number().int().min(0).max(86400).nullable(),
  tone: z.string().regex(/^#[0-9a-f]{6}$/).nullable(),
  previewExtension: z.enum(['webp', 'jpg']).nullable(),
});

/** Annonce un envoi. Répond avec les adresses où le navigateur dépose le fichier, sans passer par le site. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: EXPIRED }, { status: 401 });
  if (!isStorageReady()) {
    return NextResponse.json({ error: 'Le stockage des fichiers n’est pas relié. Voir « État du site ».' }, { status: 503 });
  }
  const input = announced.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: 'Ce fichier n’a pas pu être lu.' }, { status: 400 });

  try {
    await forgetUnfinished().catch((error) => console.error('Envois inachevés non retirés', error));
    return NextResponse.json(await announceFile(input.data));
  } catch (error) {
    if (error instanceof FileError) return NextResponse.json({ error: error.message }, { status: 422 });
    console.error('Envoi refusé', error);
    return NextResponse.json({ error: 'Le site ne peut pas recevoir de fichier pour l’instant.' }, { status: 503 });
  }
}

/** Fichiers déjà envoyés. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: EXPIRED }, { status: 401 });
  const query = new URL(request.url).searchParams;
  const kinds = (query.get('kinds') ?? '').split(',');
  try {
    const page = await listFiles({
      kinds: fileKinds.filter((kind) => kinds.includes(kind)),
      search: query.get('search')?.trim().slice(0, 100) || undefined,
      unused: query.get('unused') === '1',
      after: query.get('after') || undefined,
    });
    return NextResponse.json(page);
  } catch (error) {
    console.error('Fichiers illisibles', error);
    return NextResponse.json({ error: 'La liste des fichiers ne répond pas. Réessayez.' }, { status: 503 });
  }
}
