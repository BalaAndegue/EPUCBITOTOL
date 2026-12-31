import { extensionOf, formats } from '@/lib/files';
import { readObject } from '@/lib/storage';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Sert les fichiers envoyés depuis l'administration.
 *
 * L'offre gratuite de Neon compte chaque octet qui sort de la base et du stockage. Tout passe donc par le
 * cache de Vercel, qui accepte 10 Mo par réponse : les photos et documents d'un seul tenant, les vidéos et
 * les gros fichiers par blocs. Un fichier ne change jamais d'adresse ni de contenu.
 */
const BLOCK = 4 * 1024 * 1024;
const CACHEABLE = 9.5 * 1024 * 1024;
const PUBLIC = 'public, max-age=31536000, s-maxage=31536000, immutable';
const PRIVATE = 'private, max-age=31536000, immutable';

type Target = { key: string; tag: string; type: string; address: string };

const notFound = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'public, s-maxage=60' } });

export async function GET(request: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params;
  const format = formats[extensionOf(name)];
  if (!format || !/^[0-9a-f]{24}$/.test(id) || !/^[a-z0-9-]+\.[a-z0-9]+$/.test(name)) return notFound();

  const url = new URL(request.url);
  const target: Target = {
    key: `${id}/${name}`,
    tag: `fichier-${id}`,
    type: format.type,
    address: url.origin + url.pathname,
  };

  try {
    const block = /^\?bloc=(\d{1,2})$/.exec(url.search);
    if (block) return await sendBlock(target, Number(block[1]));
    // Une seule adresse par fichier : toute autre écriture contournerait le cache.
    if (url.search) return Response.redirect(target.address, 308);
    if (format.kind === 'video' || format.kind === 'audio') return await sendMedia(target, request.headers.get('range'));
    return await sendWhole(target);
  } catch (error) {
    console.error('Fichier indisponible', error);
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

async function sendWhole(target: Target): Promise<Response> {
  const object = await readObject(target.key);
  if (!object) return notFound();

  const size = Number(object.headers.get('content-length'));
  if (size <= CACHEABLE) {
    return new Response(object.body, {
      headers: { 'Content-Type': target.type, 'Content-Length': String(size), 'Cache-Control': PUBLIC, 'Vercel-Cache-Tag': target.tag },
    });
  }
  await object.body?.cancel();
  return sendAll(target, size);
}

async function readBlock(target: Target, index: number): Promise<{ bytes: Uint8Array<ArrayBuffer>; total: number } | null> {
  const object = await readObject(target.key, `bytes=${index * BLOCK}-${(index + 1) * BLOCK - 1}`);
  if (!object) return null;
  const bytes = new Uint8Array(await object.arrayBuffer());
  return { bytes, total: Number(object.headers.get('content-range')?.split('/')[1]) || bytes.length };
}

async function sendBlock(target: Target, index: number): Promise<Response> {
  const block = await readBlock(target, index);
  if (!block) return notFound();
  return new Response(block.bytes, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Cache-Control': PUBLIC,
      'Vercel-Cache-Tag': target.tag,
      'X-File-Size': String(block.total),
    },
  });
}

/** En ligne, le bloc est relu à travers le cache de Vercel : Neon ne l'envoie qu'une fois. */
async function loadBlock(target: Target, index: number) {
  if (process.env.VERCEL) {
    const cached = await fetch(`${target.address}?bloc=${index}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) }).catch(() => null);
    const total = Number(cached?.headers.get('x-file-size'));
    if (cached?.ok && total) return { bytes: new Uint8Array(await cached.arrayBuffer()), total };
  }
  return readBlock(target, index);
}

/** Les lecteurs vidéo demandent des morceaux : on répond jusqu'à la fin du bloc, ils redemandent la suite. */
async function sendMedia(target: Target, range: string | null): Promise<Response> {
  const asked = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
  const head = !asked || !asked[1] ? await loadBlock(target, 0) : null;
  if (!asked || (!asked[1] && !asked[2])) return head ? sendAll(target, head.total) : notFound();

  let start = Number(asked[1]);
  if (head) start = Math.max(0, head.total - Number(asked[2]));
  const index = Math.floor(start / BLOCK);
  const block = head && index === 0 ? head : await loadBlock(target, index);
  if (!block || start >= block.total) {
    return new Response(null, { status: 416, headers: block ? { 'Content-Range': `bytes */${block.total}` } : undefined });
  }

  const wanted = asked[1] && asked[2] ? Number(asked[2]) : block.total - 1;
  const end = Math.min(wanted, block.total - 1, (index + 1) * BLOCK - 1);
  const body = block.bytes.subarray(start - index * BLOCK, end - index * BLOCK + 1);
  return new Response(body, {
    status: 206,
    headers: {
      'Content-Type': target.type,
      'Content-Length': String(body.length),
      'Content-Range': `bytes ${start}-${end}/${block.total}`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': PRIVATE,
    },
  });
}

/** Fichier entier, bloc après bloc. */
function sendAll(target: Target, size: number): Response {
  let index = 0;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const block = index * BLOCK < size ? await loadBlock(target, index) : null;
        if (!block) return controller.close();
        index += 1;
        controller.enqueue(block.bytes);
      } catch (error) {
        controller.error(error);
      }
    },
  });
  return new Response(body, {
    headers: { 'Content-Type': target.type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes', 'Cache-Control': PRIVATE },
  });
}
