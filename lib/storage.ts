import 'server-only';
import { AwsClient } from 'aws4fetch';

/**
 * Stockage des fichiers chez Neon, compatible S3 (https://neon.com/docs/storage/overview).
 * L'espace est privé : les visiteurs passent par /fichiers, que Vercel garde en cache.
 */
const read = (name: string, fallback: string) => process.env[name]?.trim() || process.env[fallback]?.trim();

function connect() {
  const endpoint = read('STORAGE_ENDPOINT', 'AWS_ENDPOINT_URL_S3');
  const accessKeyId = read('STORAGE_KEY_ID', 'AWS_ACCESS_KEY_ID');
  const secretAccessKey = read('STORAGE_SECRET', 'AWS_SECRET_ACCESS_KEY');
  if (!endpoint || !accessKeyId || !secretAccessKey) return null;

  return {
    base: `${endpoint.replace(/\/+$/, '')}/${process.env.STORAGE_BUCKET?.trim() || 'uploads'}`,
    client: new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: 's3',
      region: read('STORAGE_REGION', 'AWS_REGION') || 'us-east-2',
    }),
  };
}

export const isStorageReady = () => connect() !== null;

const RETRIES = 2;

async function send(key: string, method: 'GET' | 'HEAD' | 'DELETE', range?: string): Promise<Response> {
  const storage = connect();
  if (!storage) throw new Error('Stockage des fichiers non configuré');

  for (let attempt = 0; ; attempt += 1) {
    const signed = await storage.client.sign(`${storage.base}/${key}`, { method, headers: range ? { Range: range } : undefined });
    // Avec un signal, React ne dédouble pas la réponse : annuler sa lecture libère vraiment la connexion.
    const response = await fetch(signed.url, {
      method,
      headers: signed.headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(55_000),
    });
    if (response.ok || response.status === 404 || response.status === 416) return response;
    await response.body?.cancel();
    if (attempt === RETRIES || response.status < 500) throw new Error(`Le stockage a répondu ${response.status} (${method})`);
    await new Promise((resolve) => setTimeout(resolve, 150 * 3 ** attempt));
  }
}

/** Adresse signée, valable un quart d'heure, qui permet au navigateur d'envoyer un fichier sans passer par le site. */
export async function signUpload(key: string): Promise<string> {
  const storage = connect();
  if (!storage) throw new Error('Stockage des fichiers non configuré');
  const signed = await storage.client.sign(`${storage.base}/${key}?X-Amz-Expires=900`, {
    method: 'PUT',
    aws: { signQuery: true },
  });
  return signed.url;
}

/** null : le fichier n'existe pas, ou la partie demandée est au-delà de sa fin. */
export async function readObject(key: string, range?: string): Promise<Response | null> {
  const response = await send(key, 'GET', range);
  if (response.ok) return response;
  await response.body?.cancel();
  return null;
}

/** Poids du fichier, ou null s'il n'est pas arrivé. */
export async function objectSize(key: string): Promise<number | null> {
  const response = await send(key, 'HEAD');
  return response.ok ? Number(response.headers.get('content-length')) : null;
}

export async function deleteObject(key: string): Promise<void> {
  await send(key, 'DELETE');
}
