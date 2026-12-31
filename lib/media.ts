/** Images de couverture : stockées en base (data URI), servies par /api/media. */
export const mediaKinds = ['event', 'announcement', 'department'] as const;
export type MediaKind = (typeof mediaKinds)[number];

export function isMediaKind(value: string): value is MediaKind {
  return mediaKinds.includes(value as MediaKind);
}

/** L'horodatage change l'adresse à chaque modification, ce qui permet un cache long. */
export function coverUrl(kind: MediaKind, row: { id: string; updatedAt: Date }): string {
  return `/api/media/${kind}/${row.id}?v=${row.updatedAt.getTime()}`;
}

/** Taille maximale d'une image une fois réduite dans le navigateur. */
export const MAX_COVER_BYTES = 2 * 1024 * 1024;

const DATA_IMAGE = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/;

export function parseDataImage(value: string): { type: string; base64: string; bytes: number } | null {
  const match = DATA_IMAGE.exec(value);
  if (!match) return null;
  return { type: match[1], base64: match[2], bytes: Math.floor((match[2].length * 3) / 4) };
}
