import { describe, expect, it } from 'vitest';
import { getExercise, getLesson } from '../../content/catalog';
import { DIAGNOSTIC_ITEMS } from '../../content/diagnostic';
import type { DiagnosticRunState, LessonRunState } from '../../db/types';
import { answerDiagnostic, diagnosticResult, nextDiagnosticItem } from './diagnostic';
import { advance, buildLessonPlan, computeScore, currentStep, practiceCount, recordAnswer } from './lessonSession';
import { isLessonUnlocked, lessonStatus } from './mastery';
import { stableOrder } from './shuffle';

const lesson = getLesson('a1-1-l2')!;
const isSelf = (id: string) => getExercise(id)?.type === 'free-production';

describe('stableOrder', () => {
  it('is a deterministic permutation', () => {
    const a = stableOrder('a1-1-l1-e01', 4);
    expect([...a].sort()).toEqual([0, 1, 2, 3]);
    expect(stableOrder('a1-1-l1-e01', 4)).toEqual(a);
  });
  it('does not always keep the first choice first', () => {
    const firsts = new Set(Array.from({ length: 20 }, (_, i) => stableOrder(`id-${i}`, 3)[0]));
    expect(firsts.size).toBeGreaterThan(1);
  });
});

describe('lesson plan', () => {
  it('follows warm-up → vocabulary → grammar → practice → transfer → summary', () => {
    const plan = buildLessonPlan({ lesson, dailyMinutes: 30, warmupExerciseIds: ['a1-1-l1-e03', 'a1-1-l1-e05'] });
    const kinds = plan.steps.map((s) => (s.type === 'exercise' ? s.section : s.type));
    expect(kinds.slice(0, 5)).toEqual(['intro', 'warmup', 'warmup', 'vocabulary', 'grammar']);
    expect(kinds.filter((k) => k === 'practice')).toHaveLength(lesson.exercises.length);
    expect(kinds.slice(-2)).toEqual(['transfer', 'summary']);
  });
  it('adapts practice to the daily time', () => {
    expect(practiceCount(10, 10)).toBe(6);
    expect(practiceCount(20, 10)).toBe(8);
    expect(practiceCount(45, 10)).toBe(10);
    const short = buildLessonPlan({ lesson, dailyMinutes: 15, warmupExerciseIds: [] });
    expect(short.steps.filter((s) => s.type === 'exercise' && s.section === 'practice')).toHaveLength(6);
  });
  it('keeps at most three warm-up items', () => {
    const plan = buildLessonPlan({ lesson, dailyMinutes: 30, warmupExerciseIds: ['a', 'b', 'c', 'd'] });
    expect(plan.steps.filter((s) => s.type === 'exercise' && s.section === 'warmup')).toHaveLength(3);
  });
});

function goToExercise(state: LessonRunState, id: string): LessonRunState {
  let s = state;
  while (!(currentStep(s).type === 'exercise' && (currentStep(s) as { exerciseId: string }).exerciseId === id)) s = advance(s);
  return s;
}

describe('answers, retry and score', () => {
  it('re-queues a wrong answer once, before the summary, and scores the first try only', () => {
    let s = buildLessonPlan({ lesson, dailyMinutes: 30, warmupExerciseIds: [] });
    s = goToExercise(s, 'a1-1-l2-e01');
    s = recordAnswer(s, 'incorrect', '1');
    expect(s.answered).toBe(true);
    expect(recordAnswer(s, 'correct', '0')).toBe(s); // double envoi ignoré
    const retries = s.steps.filter((x) => x.type === 'exercise' && x.retry);
    expect(retries).toEqual([{ type: 'exercise', exerciseId: 'a1-1-l2-e01', section: 'practice', retry: true }]);
    expect(s.steps.at(-2)).toEqual(retries[0]);

    // Toutes les autres réponses justes, puis la reprise juste aussi.
    s = advance(s);
    while (currentStep(s).type !== 'summary') {
      const step = currentStep(s);
      if (step.type === 'exercise') {
        s = recordAnswer(s, isSelf(step.exerciseId) ? 'self-assessed-ok' : 'correct', 'x');
        if (step.retry) expect(s.steps.filter((x) => x.type === 'exercise' && x.retry)).toHaveLength(1); // pas de 2e reprise
      }
      s = advance(s);
    }
    expect(s.outcomes['a1-1-l2-e01']).toMatchObject({ firstTry: 'incorrect', solved: true });
    expect(computeScore(s, isSelf)).toEqual({
      autoTotal: lesson.exercises.length,
      autoFirstTryCorrect: lesson.exercises.length - 1,
      selfAssessedOk: 1,
      selfAssessedTotal: 1,
    });
  });

  it('a wrong retry is not re-queued again', () => {
    let s = buildLessonPlan({ lesson, dailyMinutes: 30, warmupExerciseIds: [] });
    s = goToExercise(s, 'a1-1-l2-e03');
    s = advance(recordAnswer(s, 'incorrect', 'is'));
    const retryIndex = s.steps.findIndex((x) => x.type === 'exercise' && x.retry);
    s = { ...s, index: retryIndex, answered: false };
    s = recordAnswer(s, 'incorrect', 'is');
    expect(s.steps.filter((x) => x.type === 'exercise' && x.exerciseId === 'a1-1-l2-e03')).toHaveLength(2);
    expect(s.outcomes['a1-1-l2-e03']?.solved).toBe(false);
  });

  it('warm-up items do not count in the lesson score', () => {
    let s = buildLessonPlan({ lesson, dailyMinutes: 30, warmupExerciseIds: ['a1-1-l1-e03'] });
    s = goToExercise(s, 'a1-1-l1-e03');
    s = recordAnswer(s, 'incorrect', 'Mi');
    expect(computeScore(s, isSelf).autoTotal).toBe(lesson.exercises.length);
  });
});

describe('mastery', () => {
  const done = (date: string, correct: number, total = 10) => ({
    status: 'completed' as const,
    date,
    score: { autoTotal: total, autoFirstTryCorrect: correct, selfAssessedOk: 0, selfAssessedTotal: 1 },
  });
  it('computes statuses', () => {
    expect(lessonStatus([])).toBe('not-started');
    expect(lessonStatus([{ status: 'in-progress', date: '2026-12-15', score: null }])).toBe('in-progress');
    expect(lessonStatus([done('2026-12-15', 10)])).toBe('to-consolidate');
    // Deux réussites le même jour : pas d’évaluation différée.
    expect(lessonStatus([done('2026-12-15', 9), done('2026-12-15', 10)])).toBe('to-consolidate');
    expect(lessonStatus([done('2026-12-15', 8), done('2026-12-17', 9)])).toBe('validated');
    expect(lessonStatus([done('2026-12-15', 7), done('2026-12-17', 9)])).toBe('to-consolidate');
  });
  it('unlocks a lesson once the previous one is completed', () => {
    expect(isLessonUnlocked(1, null)).toBe(true);
    expect(isLessonUnlocked(2, 'not-started')).toBe(false);
    expect(isLessonUnlocked(2, 'in-progress')).toBe(false);
    expect(isLessonUnlocked(2, 'to-consolidate')).toBe(true);
  });
});

describe('adaptive diagnostic', () => {
  const run = (isCorrect: (itemId: string) => boolean) => {
    let state: DiagnosticRunState = { answers: [] };
    for (let guard = 0; guard < 100; guard++) {
      const item = nextDiagnosticItem(state);
      if (!item) break;
      state = answerDiagnostic(state, item, isCorrect(item.id) ? item.answer : null);
    }
    return state;
  };

  it('a true beginner stops quickly and is marked pre-A1', () => {
    const state = run(() => false);
    expect(state.answers).toHaveLength(6); // 2 erreurs par compétence
    const r = diagnosticResult(state);
    expect(r.estimate).toBeNull();
    expect(r.results.grammar).toMatchObject({ level: 'pre-A1', byLevel: { A1: '0/2' } });
  });

  it('a strong learner climbs to B2 with increasing difficulty', () => {
    const state = run(() => true);
    expect(state.answers).toHaveLength(3 * 4 * 2);
    const levels = state.answers.filter((a) => a.itemId.startsWith('g-')).map((a) => a.itemId.slice(2, 4));
    expect(levels).toEqual(['a1', 'a1', 'a2', 'a2', 'b1', 'b1', 'b2', 'b2']);
    expect(diagnosticResult(state).estimate).toBe('B2');
  });

  it('stops a branch after repeated failure and justifies each skill', () => {
    // Juste jusqu’à A2 inclus, faux au-delà.
    const state = run((id) => /-a[12]-/.test(id));
    const r = diagnosticResult(state);
    expect(r.estimate).toBe('A2');
    expect(r.results.reading.byLevel).toEqual({ A1: '2/2', A2: '2/2', B1: '0/2' });
    expect(state.answers.some((a) => a.itemId.includes('-b2-'))).toBe(false);
  });

  it('uses the median skill as the overall estimate', () => {
    const state = run((id) => id.startsWith('g-') || (id.startsWith('v-') && /-a[12]-/.test(id)) || /^r-a1/.test(id));
    const r = diagnosticResult(state);
    expect([r.results.grammar.level, r.results.vocabulary.level, r.results.reading.level]).toEqual(['B2', 'A2', 'A1']);
    expect(r.estimate).toBe('A2');
  });

  it('ignores a second answer to the same item', () => {
    const item = DIAGNOSTIC_ITEMS[0]!;
    const s1 = answerDiagnostic({ answers: [] }, item, 0);
    expect(answerDiagnostic(s1, item, 1)).toBe(s1);
  });
});
