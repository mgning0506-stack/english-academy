import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getExercise } from '../content/catalog';
import { createDatabase, type EnglishAcademyDB } from '../db/database';
import { createProfile } from '../db/repository';
import { nextDiagnosticItem } from '../domain/learning/diagnostic';
import { advance, currentStep } from '../domain/learning/lessonSession';
import {
  addActiveSeconds,
  completeDiagnostic,
  completeLesson,
  pickWarmup,
  saveDiagnosticRun,
  saveLessonRun,
  startOrResumeDiagnostic,
  startOrResumeLesson,
  submitLessonAnswer,
  XP,
} from './learning';
import { answerDiagnostic } from '../domain/learning/diagnostic';

let db: EnglishAcademyDB;
beforeEach(async () => {
  db = createDatabase(`learning-${crypto.randomUUID()}`);
  await db.open();
  await createProfile(
    { displayName: 'T', levelEstimate: 'A1', levelSource: 'self-declared', uiLanguage: 'fr', dailyMinutes: 30, goals: [] },
    db,
  );
});
afterEach(async () => {
  await db.delete();
});

const correctResponse = (id: string) => {
  const e = getExercise(id)!;
  if (e.type === 'mcq') return String(e.answer);
  if (e.type === 'free-production') return 'Hi! I’m T.';
  return e.accepted[0]!;
};

async function playLesson(lessonId: string, wrongIds: string[] = [], interruptAt = -1) {
  let session = await startOrResumeLesson(lessonId, { dailyMinutes: 30 }, db);
  let run = session.lessonRun!;
  let steps = 0;
  while (currentStep(run).type !== 'summary') {
    if (steps === interruptAt) {
      // Simule une fermeture de l’application : on reprend depuis la base.
      session = await startOrResumeLesson(lessonId, { dailyMinutes: 30 }, db);
      expect(session.lessonRun).toEqual(run);
    }
    const step = currentStep(run);
    if (step.type === 'exercise') {
      const e = getExercise(step.exerciseId)!;
      const wrong = wrongIds.includes(e.id) && !step.retry;
      const result = e.type === 'free-production' ? 'self-assessed-ok' : wrong ? 'incorrect' : 'correct';
      run = await submitLessonAnswer(session.id, wrong ? 'zzz' : correctResponse(e.id), result, db);
      // Double clic : aucune double tentative ni double XP.
      await submitLessonAnswer(session.id, 'zzz', 'incorrect', db);
    }
    run = advance(run);
    await saveLessonRun(session.id, run, db);
    steps++;
  }
  return completeLesson(session.id, db);
}

describe('lesson session persistence', () => {
  it('runs a full lesson, records attempts, mistakes, score and XP once', async () => {
    const done = await playLesson('a1-1-l1', ['a1-1-l1-e03'], 5);
    expect(done.status).toBe('completed');
    expect(done.score).toEqual({ autoTotal: 10, autoFirstTryCorrect: 9, selfAssessedOk: 1, selfAssessedTotal: 1 });
    const mistakes = await db.mistakes.toArray();
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]).toMatchObject({ exerciseId: 'a1-1-l1-e03', correction: 'My name is Daniel.', original: 'zzz name is Daniel.', count: 1 });
    // 10 exercices + transfert résolus (2 XP chacun) + fin de leçon.
    const xp = (await db.xpEvents.toArray()).reduce((s, e) => s + e.points, 0);
    expect(xp).toBe(11 * XP.exercise + XP.lessonCompleted);
    // Terminer deux fois ne redonne pas d’XP.
    await completeLesson(done.id, db);
    expect((await db.xpEvents.toArray()).reduce((s, e) => s + e.points, 0)).toBe(xp);
    // 10 + 1 transfert + 1 reprise = 12 tentatives (les doubles clics sont ignorés).
    expect(await db.attempts.count()).toBe(12);
    expect((await db.attempts.where('exerciseId').equals('a1-1-l1-e03').toArray()).map((a) => a.firstTry).sort()).toEqual([false, true]);
  });

  it('starts the next lesson with a warm-up on previous mistakes', async () => {
    await playLesson('a1-1-l1', ['a1-1-l1-e08']);
    const warmup = await pickWarmup('a1-1-l2', db);
    expect(warmup[0]).toBe('a1-1-l1-e08');
    expect(warmup).toHaveLength(3);
    expect(await pickWarmup('a1-1-l1', db)).toEqual([]);
  });

  it('counts only active time on in-progress sessions', async () => {
    const s = await startOrResumeLesson('a1-1-l1', { dailyMinutes: 30 }, db);
    await addActiveSeconds(s.id, 30, db);
    await addActiveSeconds(s.id, 12.4, db);
    expect((await db.sessions.get(s.id))?.activeSeconds).toBe(42);
  });
});

describe('diagnostic persistence', () => {
  it('replaces the self-estimate with an indicative diagnostic result', async () => {
    const session = await startOrResumeDiagnostic(db);
    let run = session.diagnosticRun!;
    for (let i = 0; i < 100; i++) {
      const item = nextDiagnosticItem(run);
      if (!item) break;
      run = answerDiagnostic(run, item, /-a1-/.test(item.id) ? item.answer : null);
      await saveDiagnosticRun(session.id, run, db);
    }
    // Reprise : la même séance est rendue.
    expect((await startOrResumeDiagnostic(db)).id).toBe(session.id);
    const a = await completeDiagnostic(session.id, db);
    expect(a.estimate).toBe('A1');
    expect(a.skills).toMatchObject({ listening: null, speaking: null, writing: null });
    expect(a.results.grammar?.byLevel).toEqual({ A1: '2/2', A2: '0/2' });
    expect(await db.profile.get('me')).toMatchObject({ levelEstimate: 'A1', levelSource: 'diagnostic' });
    await completeDiagnostic(session.id, db);
    expect(await db.assessments.count()).toBe(1);
    expect(await db.xpEvents.count()).toBe(1);
    expect(await db.attempts.count()).toBe(run.answers.length);
  });
});
