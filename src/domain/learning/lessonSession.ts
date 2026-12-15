import type { Lesson } from '../../content/types';
import type { AttemptResult, LessonRunState, SessionScore, SessionStep } from '../../db/types';

/**
 * Moteur de séance (pur, sans accès à la base) : plan, réponses, reprise des erreurs, bilan.
 * Séance type (03_LEARNING_ENGINE) : rappel → vocabulaire → grammaire → pratique → transfert → bilan.
 */

/** Nombre d’exercices de pratique selon le temps quotidien choisi. */
export function practiceCount(dailyMinutes: number, available: number): number {
  if (dailyMinutes <= 15) return Math.min(available, 6);
  if (dailyMinutes <= 20) return Math.min(available, 8);
  return available;
}

export interface PlanInput {
  lesson: Lesson;
  dailyMinutes: number;
  /** Exercices de la leçon précédente à rappeler, par ordre de priorité (erreurs fréquentes d’abord). */
  warmupExerciseIds: string[];
}

export function buildLessonPlan({ lesson, dailyMinutes, warmupExerciseIds }: PlanInput): LessonRunState {
  const steps: SessionStep[] = [{ type: 'intro' }];
  for (const id of warmupExerciseIds.slice(0, 3)) {
    steps.push({ type: 'exercise', exerciseId: id, section: 'warmup', retry: false });
  }
  steps.push({ type: 'vocabulary' }, { type: 'grammar' });
  const practice = lesson.exercises.slice(0, practiceCount(dailyMinutes, lesson.exercises.length));
  for (const ex of practice) steps.push({ type: 'exercise', exerciseId: ex.id, section: 'practice', retry: false });
  steps.push({ type: 'exercise', exerciseId: lesson.transfer.id, section: 'transfer', retry: false });
  steps.push({ type: 'summary' });
  return { steps, index: 0, answered: false, outcomes: {} };
}

export function currentStep(state: LessonRunState): SessionStep {
  const step = state.steps[state.index];
  if (!step) throw new Error('Invalid session index');
  return step;
}

/**
 * Enregistre la réponse à l’étape courante (sans avancer : l’interface affiche d’abord la correction).
 * Une erreur au premier essai programme une reprise de l’exercice juste avant le bilan.
 */
export function recordAnswer(state: LessonRunState, result: AttemptResult, response: string): LessonRunState {
  const step = currentStep(state);
  if (step.type !== 'exercise') throw new Error('Current step is not an exercise');
  if (state.answered) return state; // double clic ou double envoi : ignoré
  const solved = result === 'correct' || result === 'self-assessed-ok';
  const previous = state.outcomes[step.exerciseId];
  const outcomes = {
    ...state.outcomes,
    [step.exerciseId]: {
      firstTry: previous?.firstTry ?? result,
      solved: solved || (previous?.solved ?? false),
      lastResponse: response,
    },
  };
  let steps = state.steps;
  const alreadyQueued = state.steps.some((s, i) => i > state.index && s.type === 'exercise' && s.exerciseId === step.exerciseId);
  if (result === 'incorrect' && !step.retry && !alreadyQueued) {
    const summaryIndex = steps.findIndex((s) => s.type === 'summary');
    steps = [...steps.slice(0, summaryIndex), { ...step, retry: true }, ...steps.slice(summaryIndex)];
  }
  return { ...state, steps, outcomes, answered: true };
}

export function advance(state: LessonRunState): LessonRunState {
  return { ...state, index: Math.min(state.index + 1, state.steps.length - 1), answered: false };
}

export function isAtSummary(state: LessonRunState): boolean {
  return currentStep(state).type === 'summary';
}

/** Score de la séance : seuls les exercices de pratique corrigés automatiquement comptent pour la maîtrise. */
export function computeScore(state: LessonRunState, isSelfAssessed: (exerciseId: string) => boolean): SessionScore {
  const scored = new Set<string>();
  for (const s of state.steps) {
    if (s.type === 'exercise' && s.section !== 'warmup') scored.add(s.exerciseId);
  }
  let autoTotal = 0;
  let autoFirstTryCorrect = 0;
  let selfAssessedTotal = 0;
  let selfAssessedOk = 0;
  for (const id of scored) {
    const outcome = state.outcomes[id];
    if (isSelfAssessed(id)) {
      selfAssessedTotal += 1;
      if (outcome?.firstTry === 'self-assessed-ok') selfAssessedOk += 1;
    } else {
      autoTotal += 1;
      if (outcome?.firstTry === 'correct') autoFirstTryCorrect += 1;
    }
  }
  return { autoTotal, autoFirstTryCorrect, selfAssessedOk, selfAssessedTotal };
}

export function progressRatio(state: LessonRunState): number {
  return state.steps.length <= 1 ? 1 : state.index / (state.steps.length - 1);
}
