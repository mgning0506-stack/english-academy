/** Date locale au format AAAA-MM-JJ (pas UTC : la série suit le calendrier de l'apprenant). */
export function toLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Ajoute n jours à une date locale AAAA-MM-JJ, en restant en heure locale (robuste aux changements d'heure). */
export function addDaysToLocalDate(localDate: string, days: number): string {
  const [y, m, d] = localDate.split('-').map(Number) as [number, number, number];
  return toLocalDate(new Date(y, m - 1, d + days, 12));
}

export function daysBetween(fromIso: string, to: Date = new Date()): number {
  return Math.floor((to.getTime() - new Date(fromIso).getTime()) / 86_400_000);
}
