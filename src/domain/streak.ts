import { addDaysToLocalDate } from './dates';

/**
 * Série de jours consécutifs avec au moins une activité terminée.
 * - `activeDates` : dates locales AAAA-MM-JJ (doublons autorisés).
 * - La série reste valable tant que la dernière activité date d'aujourd'hui ou d'hier
 *   (on ne la casse pas avant la fin de la journée en cours ; aucun retrait punitif).
 */
export function computeStreak(activeDates: Iterable<string>, today: string): number {
  const days = new Set(activeDates);
  if (days.size === 0) return 0;

  let cursor = days.has(today) ? today : addDaysToLocalDate(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDaysToLocalDate(cursor, -1);
  }
  return streak;
}

export function totalXp(events: Iterable<{ points: number }>): number {
  let sum = 0;
  for (const e of events) sum += e.points;
  return sum;
}
