/** Place d'une photo : sa part de la largeur de la ligne, et le nombre d'espaces que compte cette ligne. */
export type Place = { share: number; gaps: number };

/**
 * Range des photos en lignes qui remplissent la largeur, sans en recadrer aucune.
 * Parmi tous les découpages possibles, garde celui dont les lignes approchent le mieux la hauteur voulue.
 */
export function layRows(ratios: number[], width: number, height: number): Place[] {
  const best = [0];
  const cut = [0];
  for (let end = 1; end <= ratios.length; end += 1) {
    best[end] = Infinity;
    let sum = 0;
    for (let start = end - 1; start >= Math.max(0, end - 10); start -= 1) {
      sum += ratios[start];
      const cost = best[start] + Math.log(width / sum / height) ** 2;
      if (cost < best[end]) {
        best[end] = cost;
        cut[end] = start;
      }
    }
  }

  const places: Place[] = [];
  for (let end = ratios.length; end > 0; end = cut[end]) {
    const row = ratios.slice(cut[end], end);
    const sum = row.reduce((total, ratio) => total + ratio, 0);
    places.unshift(...row.map((ratio) => ({ share: ratio / sum, gaps: row.length - 1 })));
  }
  return places;
}
