import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySubscriber } from '@/lib/unsubscribe';

export const dynamic = 'force-dynamic';

function read(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  return { id: searchParams.get('id') ?? '', signature: searchParams.get('t') ?? '' };
}

/** Désabonnement en un clic demandé par la messagerie (en-tête List-Unsubscribe-Post). */
export async function POST(request: NextRequest) {
  const { id, signature } = read(request);
  if (!verifySubscriber(id, signature)) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  try {
    await prisma.subscriber.deleteMany({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Désabonnement non enregistré', error);
    return NextResponse.json({ error: 'server' }, { status: 503 });
  }
}

/** Ouvert dans un navigateur : on renvoie vers la page de confirmation. */
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL(`/fr/unsubscribe${request.nextUrl.search}`, request.url));
}
