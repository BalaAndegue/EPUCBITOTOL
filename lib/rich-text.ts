/**
 * Textes mis en forme des leçons. Ils sont gardés sous la forme d'un arbre, jamais de HTML : seuls les éléments
 * listés ici existent, et le site les dessine lui-même (components/RichText.tsx).
 */
export type RichMark = { type: 'bold' | 'italic' | 'underline' } | { type: 'link'; attrs: { href: string } };
export type RichNode = {
  type: string;
  attrs?: { level?: number };
  text?: string;
  marks?: RichMark[];
  content?: RichNode[];
};

const containers: Record<string, string[]> = {
  doc: ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote', 'table', 'horizontalRule'],
  paragraph: ['text', 'hardBreak'],
  heading: ['text', 'hardBreak'],
  bulletList: ['listItem'],
  orderedList: ['listItem'],
  listItem: ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote'],
  blockquote: ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote'],
  table: ['tableRow'],
  tableRow: ['tableHeader', 'tableCell'],
  tableHeader: ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote'],
  tableCell: ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote'],
};

const MAX_TEXT = 200_000;
const isObject = (value: unknown): value is Record<string, any> => typeof value === 'object' && value !== null;

function cleanMarks(value: unknown): RichMark[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((mark): RichMark[] => {
    if (!isObject(mark)) return [];
    if (mark.type === 'bold' || mark.type === 'italic' || mark.type === 'underline') return [{ type: mark.type }];
    const href = mark.type === 'link' ? String(mark.attrs?.href ?? '') : '';
    return /^(https?:\/\/|mailto:|tel:)\S+$/i.test(href) && href.length <= 500 ? [{ type: 'link', attrs: { href } }] : [];
  });
}

function cleanNode(value: unknown, allowed: string[], depth: number): RichNode | null {
  if (!isObject(value) || !allowed.includes(value.type) || depth > 12) return null;

  if (value.type === 'text') {
    if (typeof value.text !== 'string' || !value.text) return null;
    const marks = cleanMarks(value.marks);
    return { type: 'text', text: value.text, ...(marks.length > 0 && { marks }) };
  }
  const children = containers[value.type];
  if (!children) return { type: value.type };

  const content = Array.isArray(value.content)
    ? value.content.flatMap((child) => cleanNode(child, children, depth + 1) ?? [])
    : [];
  if (content.length === 0 && value.type !== 'paragraph' && !/^table(Cell|Header)$/.test(value.type)) return null;
  return {
    type: value.type,
    ...(value.type === 'heading' && { attrs: { level: value.attrs?.level === 3 ? 3 : 2 } }),
    ...(content.length > 0 && { content }),
  };
}

export function richTextToPlain(node: RichNode | null | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return ' ';
  const inner = (node.content ?? []).map(richTextToPlain).join(node.type === 'paragraph' || node.type === 'heading' ? '' : ' ');
  return inner.trim();
}

/** Reconstruit le texte en ne gardant que ce que le site sait afficher. null : texte vide. */
export function cleanRichText(value: unknown): RichNode | null {
  if (!isObject(value)) return null;
  const doc = cleanNode(value, ['doc'], 0);
  const text = richTextToPlain(doc);
  if (!doc || !text) return null;
  if (text.length > MAX_TEXT) throw new Error('Texte trop long');
  return doc;
}
