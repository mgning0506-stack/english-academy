import type { StudySession } from '../../db/types';

/**
 * Statut d’une leçon (01_PRODUCT_SPEC, 03_LEARNING_ENGINE) :
 * - not-started : aucune séance ;
 * - in-progress : séance commencée, jamais terminée ;
 * - to-consolidate : au moins une séance terminée, critère de maîtrise non atteint ;
 * - validated : ≥ 80 % au premier essai sur au moins deux séances terminées, à des jours différents
 *   (la seconde est donc une évaluation différée). Règle interne ajustable, pas une certification CECRL.
 */
export type LessonStatus = 'not-started' | 'in-progress' | 'to-consolidate' | 'validated';

export const MASTERY_THRESHOLD = 0.8;

export function sessionRatio(session: Pick<StudySession, 'score'>): number | null {
  const score = session.score;
  if (!score || score.autoTotal === 0) return null;
  return score.autoFirstTryCorrect / score.autoTotal;
}

export function lessonStatus(sessions: Pick<StudySession, 'status' | 'score' | 'date'>[]): LessonStatus {
  if (sessions.length === 0) return 'not-started';
  const completed = sessions.filter((s) => s.status === 'completed');
  if (completed.length === 0) return 'in-progress';
  const masteredDays = new Set(
    completed.filter((s) => (sessionRatio(s) ?? 0) >= MASTERY_THRESHOLD).map((s) => s.date),
  );
  return masteredDays.size >= 2 ? 'validated' : 'to-consolidate';
}

/** Une leçon est accessible si c’est la première du module ou si la précédente a été terminée au moins une fois. */
export function isLessonUnlocked(order: number, previousStatus: LessonStatus | null): boolean {
  if (order <= 1 || previousStatus === null) return true;
  return previousStatus === 'to-consolidate' || previousStatus === 'validated';
}
