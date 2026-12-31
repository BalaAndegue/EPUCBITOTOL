import type { FileInfo, FileKind } from '@/lib/files';
import { FileProblem, prepareFile } from '@/lib/prepare-file';

export type UploadStep = { label: string; ratio: number | null };

const OFFLINE = 'L’envoi a été coupé. Vérifiez votre connexion, puis réessayez.';

async function call(url: string, method: string, body?: object): Promise<any> {
  const response = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new FileProblem(OFFLINE);
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new FileProblem(data?.error ?? 'Le site n’a pas accepté ce fichier. Réessayez.');
  return data;
}

function put(url: string, body: Blob, onProgress?: (ratio: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', url);
    request.upload.onprogress = (event) => event.lengthComputable && onProgress?.(event.loaded / event.total);
    request.onload = () => (request.status < 300 ? resolve() : reject(new Error(`Le stockage a répondu ${request.status}`)));
    request.onerror = () => reject(new Error('Réseau coupé'));
    request.send(body);
  });
}

/** Réseau mobile instable : trois essais, de plus en plus espacés. */
async function putWithRetry(url: string, body: Blob, onProgress?: (ratio: number) => void): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await put(url, body, onProgress);
    } catch (error) {
      console.warn('Envoi interrompu', error);
      if (attempt === 3) throw new FileProblem(OFFLINE);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

/** Prépare le fichier, l'envoie, puis demande au site de le vérifier. */
export async function uploadFile(file: File, kinds: FileKind[], onStep: (step: UploadStep) => void): Promise<FileInfo> {
  onStep({ label: 'Préparation', ratio: null });
  const prepared = await prepareFile(file, kinds, (ratio) => onStep({ label: 'Allègement', ratio }));
  const { body, preview, ...details } = prepared;

  const { id, main, preview: previewUrl } = await call('/api/admin/files', 'POST', {
    ...details,
    size: body.size,
    previewExtension: preview && (preview.type === 'image/webp' ? 'webp' : 'jpg'),
  });
  onStep({ label: 'Envoi', ratio: 0 });
  await Promise.all([
    putWithRetry(main, body, (ratio) => onStep({ label: 'Envoi', ratio })),
    preview && previewUrl ? putWithRetry(previewUrl, preview) : null,
  ]);
  onStep({ label: 'Vérification', ratio: null });
  return (await call(`/api/admin/files/${id}`, 'PUT')).file;
}
