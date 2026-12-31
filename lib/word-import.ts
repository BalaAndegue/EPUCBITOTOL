/** Reprend le texte d'un document Word (.docx) dans l'éditeur. Les images restent dans le document. */
const styleMap = [
  "p[style-name='Title'] => h2:fresh",
  "p[style-name='Titre'] => h2:fresh",
  "p[style-name='heading 1'] => h2:fresh",
  "p[style-name='heading 2'] => h3:fresh",
  "p[style-name='heading 3'] => h3:fresh",
  "p[style-name='heading 4'] => h3:fresh",
  "p[style-name='Quote'] => blockquote > p:fresh",
  "p[style-name='Intense Quote'] => blockquote > p:fresh",
  'u => u',
];

/** Étoiles, flèches et autres signes décoratifs placés devant un paragraphe. */
const ORNAMENT = /^[\s\u2190-\u21ff\u2500-\u27bf\u2b00-\u2bff\ufe0f\ud83c-\udfff]+/;

function dropOrnament(node: Element): void {
  const walker = node.ownerDocument.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    text.nodeValue = (text.nodeValue ?? '').replace(ORNAMENT, '');
    if (text.nodeValue) return;
  }
}

export async function wordToHtml(source: ArrayBuffer): Promise<string> {
  // Sans déstructurer : webpack retirerait sinon les fonctions de ce module CommonJS, qu'il croit inutilisées.
  const mammoth = await import('mammoth').then((loaded) => loaded.default);
  const { value } = await mammoth.convertToHtml({ arrayBuffer: source }, { styleMap });
  const page = new DOMParser().parseFromString(value, 'text/html');

  page.querySelectorAll('img, a[id]:empty').forEach((node) => node.remove());
  // Un tableau d'une seule colonne est une suite d'encadrés.
  page.querySelectorAll('table').forEach((table) => {
    const rows = Array.from(table.rows);
    if (rows.some((row) => row.cells.length !== 1)) return;
    const quotes = rows.map((row) => {
      const quote = page.createElement('blockquote');
      quote.append(...Array.from(row.cells[0].childNodes));
      return quote;
    });
    table.replaceWith(...quotes);
  });
  page.querySelectorAll('h2 strong, h3 strong').forEach((node) => node.replaceWith(...Array.from(node.childNodes)));
  page.querySelectorAll('p, li, h2, h3').forEach((node) => {
    if (!node.textContent?.trim()) node.remove();
    else dropOrnament(node);
  });
  return page.body.innerHTML;
}
