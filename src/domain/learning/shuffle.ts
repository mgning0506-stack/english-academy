/** Hachage simple et stable (FNV-1a) d’une chaîne. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Permutation déterministe de 0..n-1 à partir d’une graine (ex. l’identifiant de l’exercice) :
 * l’ordre d’affichage est stable d’une visite à l’autre (reprise exacte) mais la bonne réponse
 * n’est pas toujours à la même place.
 */
export function stableOrder(seed: string, n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  let state = hash(seed) || 1;
  for (let i = n - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}
