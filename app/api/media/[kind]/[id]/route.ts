import { prisma } from '@/lib/prisma';
import { isMediaKind, parseDataImage, type MediaKind } from '@/lib/media';

export const dynamic = 'force-dynamic';

function readCover(kind: MediaKind, id: string) {
  const query = { where: { id }, select: { coverImage: true } } as const;
  if (kind === 'event') return prisma.event.findUnique(query);
  if (kind === 'announcement') return prisma.announcement.findUnique(query);
  return prisma.department.findUnique(query);
}

/** Sert une image de couverture enregistrée en base, avec un cache long (l'adresse change à chaque modification). */
export async function GET(request: Request, { params }: { params: { kind: string; id: string } }) {
  if (!isMediaKind(params.kind)) return new Response(null, { status: 404 });

  let cover: string | null | undefined;
  try {
    cover = (await readCover(params.kind, params.id))?.coverImage;
  } catch (error) {
    console.error('Image indisponible', error);
    return new Response(null, { status: 503 });
  }
  if (!cover) return new Response(null, { status: 404 });

  // Anciennes images enregistrées sous forme d'adresse.
  if (/^(https?:\/\/|\/(?!\/))/.test(cover)) return Response.redirect(new URL(cover, request.url), 302);

  const image = parseDataImage(cover);
  if (!image) return new Response(null, { status: 404 });

  return new Response(Buffer.from(image.base64, 'base64'), {
    headers: {
      'Content-Type': image.type,
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  });
}
