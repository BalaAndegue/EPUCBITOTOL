/** « Baptême au nom de Jésus » devient « bapteme-au-nom-de-jesus ». */
export function toSlug(text: string, fallback = 'page'): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

/** Adresse lisible d'un contenu. L'identifiant, à la fin, suffit à le retrouver si le titre change. */
export const slugFor = (item: { id: string; title: string }) => `${toSlug(item.title)}-${item.id}`;

export const idFromSlug = (slug: string) => slug.slice(slug.lastIndexOf('-') + 1);
