import { NextResponse } from 'next/server';
import { confirmFile, FileError } from '@/lib/file-store';
import { toFileInfo } from '@/lib/files';
import { isAdmin } from '@/lib/require-admin';

/** Le navigateur a fini d'envoyer le fichier : on vérifie ce qui est arrivé. */
export async function PUT(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez.' }, { status: 401 });
  }
  try {
    return NextResponse.json({ file: toFileInfo(await confirmFile((await params).id)) });
  } catch (error) {
    if (error instanceof FileError) return NextResponse.json({ error: error.message }, { status: 422 });
    console.error('Vérification impossible', error);
    return NextResponse.json({ error: 'Le fichier n’a pas pu être vérifié. Réessayez.' }, { status: 503 });
  }
}
