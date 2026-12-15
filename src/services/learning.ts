import { getExercise, getLesson, previousLesson } from '../content/catalog';
import { db as defaultDb, type EnglishAcademyDB } from '../db/database';
import { newId } from '../db/ids';
import type { Assessment, AttemptResult, DiagnosticRunState, LessonRunState, Profile, StudySession } from '../db/types';
import { toLocalDate } from '../domain/dates';
import { diagnosticResult } from '../domain/learning/diagnostic';
import { buildLessonPlan, computeScore, currentStep, recordAnswer } from '../domain/learning/lessonSession';

/** Barème XP (gamification modérée) : récompense l’activité terminée, jamais le niveau. */
export const XP = { exercise: 2, warmup: 1, lessonCompleted: 10, diagnosticCompleted: 10 } as const;

const nowIso = () => new Date().toISOString();

/** Ajoute un évènement XP une seule fois par source (l’index unique &sourceId le garantit aussi). */
async function awardXp(database: EnglishAcademyDB, sourceId: string, points: number): Promise<void> {
  if (await database.xpEvents.where('sourceId').equals(sourceId).count()) return;
  const now = new Date();
  await database.xpEvents.add({ id: newId(), sourceId, points, date: now.toISOString(), localDate: toLocalDate(now) });
}

/** Rappel : exercices de la leçon précédente, erreurs les plus fréquentes d’abord (hors production libre). */
export async function pickWarmup(lessonId: string, database: EnglishAcademyDB = defaultDb): Promise<string[]> {
  const lesson = getLesson(lessonId);
  const previous = lesson && previousLesson(lesson);
  if (!previous) return [];
  const candidates = previous.exercises.map((e) => e.id);
  const mistakes = await database.mistakes.where('exerciseId').anyOf(candidates).toArray();
  const byErrors = [...mistakes].sort((a, b) => b.count - a.count).map((m) => m.exerciseId!);
  const rest = previous.exercises.filter((e) => e.type !== 'mcq').map((e) => e.id);
  return [...new Set([...byErrors, ...rest])].slice(0, 3);
}

export async function findInProgressLesson(lessonId: string, database: EnglishAcademyDB = defaultDb) {
  return database.sessions
    .where('lessonId')
    .equals(lessonId)
    .filter((s) => s.status === 'in-progress')
    .first();
}

/** Reprend la séance en cours de la leçon, ou en crée une nouvelle. */
export async function startOrResumeLesson(
  lessonId: string,
  profile: Pick<Profile, 'dailyMinutes'>,
  database: EnglishAcademyDB = defaultDb,
): Promise<StudySession> {
  const existing = await findInProgressLesson(lessonId, database);
  if (existing) return existing;
  const lesson = getLesson(lessonId);
  if (!lesson) throw new Error(`Unknown lesson ${lessonId}`);
  const now = nowIso();
  const session: StudySession = {
    id: newId(),
    kind: 'lesson',
    lessonId,
    date: toLocalDate(),
    activities: [],
    activeSeconds: 0,
    status: 'in-progress',
    lessonRun: buildLessonPlan({
      lesson,
      dailyMinutes: profile.dailyMinutes,
      warmupExerciseIds: await pickWarmup(lessonId, database),
    }),
    diagnosticRun: null,
    score: null,
    startedAt: now,
    updatedAt: now,
    completedAt: null,
  };
  await database.sessions.add(session);
  return session;
}

export async function saveLessonRun(sessionId: string, run: LessonRunState, database: EnglishAcademyDB = defaultDb) {
  await database.sessions.update(sessionId, { lessonRun: run, updatedAt: nowIso() });
}

/** Ajoute du temps actif réellement mesuré (jamais estimé). */
export async function addActiveSeconds(sessionId: string, seconds: number, database: EnglishAcademyDB = defaultDb) {
  if (seconds <= 0) return;
  await database.transaction('rw', database.sessions, async () => {
    const s = await database.sessions.get(sessionId);
    if (!s || s.status !== 'in-progress') return;
    await database.sessions.update(sessionId, { activeSeconds: s.activeSeconds + Math.round(seconds), updatedAt: nowIso() });
  });
}

/**
 * Enregistre une réponse : tentative, carnet d’erreurs, XP et nouvel état de séance, en une transaction.
 * Renvoie le nouvel état (correction affichée, pas encore avancé).
 */
export async function submitLessonAnswer(
  sessionId: string,
  response: string,
  result: AttemptResult,
  database: EnglishAcademyDB = defaultDb,
): Promise<LessonRunState> {
  return database.transaction('rw', [database.sessions, database.attempts, database.mistakes, database.xpEvents], async () => {
    const session = await database.sessions.get(sessionId);
    if (!session?.lessonRun || session.status !== 'in-progress') throw new Error('No active lesson session');
    const run = session.lessonRun;
    if (run.answered) return run;
    const step = currentStep(run);
    if (step.type !== 'exercise') throw new Error('Current step is not an exercise');
    const exercise = getExercise(step.exerciseId);
    if (!exercise) throw new Error(`Unknown exercise ${step.exerciseId}`);
    const now = nowIso();
    const firstTry = !(step.exerciseId in run.outcomes);

    await database.attempts.add({
      id: newId(),
      exerciseId: exercise.id,
      sessionId,
      lessonId: session.lessonId,
      response,
      result,
      firstTry,
      timestamp: now,
    });

    if (result === 'incorrect' && exercise.type !== 'free-production') {
      const correction =
        exercise.type === 'mcq'
          ? (exercise.choices[exercise.answer] ?? '')
          : exercise.type === 'cloze'
            ? exercise.sentence.replace('___', exercise.accepted[0] ?? '')
            : (exercise.accepted[0] ?? '');
      const original =
        exercise.type === 'mcq'
          ? (exercise.choices[Number(response)] ?? '')
          : exercise.type === 'cloze'
            ? exercise.sentence.replace('___', response.trim() || '…')
            : response;
      const existing = await database.mistakes.where('exerciseId').equals(exercise.id).first();
      if (existing) {
        await database.mistakes.update(existing.id, { count: existing.count + 1, lastSeen: now, original });
      } else {
        await database.mistakes.add({
          id: newId(),
          exerciseId: exercise.id,
          original,
          correction,
          category: exercise.category,
          count: 1,
          lastSeen: now,
        });
      }
    }

    const next = recordAnswer(run, result, response);
    const solvedNow = next.outcomes[exercise.id]?.solved && !run.outcomes[exercise.id]?.solved;
    if (solvedNow) {
      await awardXp(database, `ex:${sessionId}:${exercise.id}`, step.section === 'warmup' ? XP.warmup : XP.exercise);
    }
    await database.sessions.update(sessionId, {
      lessonRun: next,
      activities: [...new Set([...session.activities, step.section])],
      updatedAt: now,
    });
    return next;
  });
}

/** Termine la séance : score, statut et XP de fin (une seule fois, même en cas de double appel). */
export async function completeLesson(sessionId: string, database: EnglishAcademyDB = defaultDb): Promise<StudySession> {
  return database.transaction('rw', [database.sessions, database.xpEvents], async () => {
    const session = await database.sessions.get(sessionId);
    if (!session?.lessonRun) throw new Error('No lesson session');
    if (session.status === 'completed') return session;
    const score = computeScore(session.lessonRun, (id) => getExercise(id)?.type === 'free-production');
    const completed: StudySession = { ...session, status: 'completed', score, completedAt: nowIso(), updatedAt: nowIso() };
    await database.sessions.put(completed);
    await awardXp(database, `lesson:${sessionId}`, XP.lessonCompleted);
    return completed;
  });
}

/* ------------------------------------------------------------------ */
/* Diagnostic                                                           */
/* ------------------------------------------------------------------ */

export async function startOrResumeDiagnostic(database: EnglishAcademyDB = defaultDb): Promise<StudySession> {
  const existing = await database.sessions
    .where('kind')
    .equals('diagnostic')
    .filter((s) => s.status === 'in-progress')
    .first();
  if (existing) return existing;
  const now = nowIso();
  const session: StudySession = {
    id: newId(),
    kind: 'diagnostic',
    lessonId: null,
    date: toLocalDate(),
    activities: ['diagnostic'],
    activeSeconds: 0,
    status: 'in-progress',
    lessonRun: null,
    diagnosticRun: { answers: [] },
    score: null,
    startedAt: now,
    updatedAt: now,
    completedAt: null,
  };
  await database.sessions.add(session);
  return session;
}

export async function saveDiagnosticRun(sessionId: string, run: DiagnosticRunState, database: EnglishAcademyDB = defaultDb) {
  await database.transaction('rw', database.sessions, database.attempts, async () => {
    const session = await database.sessions.get(sessionId);
    if (!session || session.status !== 'in-progress') throw new Error('No active diagnostic');
    const last = run.answers.at(-1);
    const already = session.diagnosticRun?.answers.length ?? 0;
    if (last && run.answers.length > already) {
      await database.attempts.add({
        id: newId(),
        exerciseId: last.itemId,
        sessionId,
        lessonId: null,
        response: last.response === null ? '' : String(last.response),
        result: last.correct ? 'correct' : 'incorrect',
        firstTry: true,
        timestamp: nowIso(),
      });
    }
    await database.sessions.update(sessionId, { diagnosticRun: run, updatedAt: nowIso() });
  });
}

/** Termine le diagnostic : évaluation enregistrée, estimation du profil remplacée (source « diagnostic »), XP. */
export async function completeDiagnostic(sessionId: string, database: EnglishAcademyDB = defaultDb): Promise<Assessment> {
  return database.transaction('rw', [database.sessions, database.assessments, database.profile, database.xpEvents], async () => {
    const session = await database.sessions.get(sessionId);
    if (!session?.diagnosticRun) throw new Error('No diagnostic session');
    const existing = await database.assessments.get(`assessment:${sessionId}`);
    if (session.status === 'completed' && existing) return existing;
    const result = diagnosticResult(session.diagnosticRun);
    const now = nowIso();
    const assessment: Assessment = {
      id: `assessment:${sessionId}`,
      kind: 'diagnostic',
      skills: { ...result.scores, listening: null, speaking: null, writing: null },
      results: result.results,
      estimate: result.estimate,
      evidence: session.diagnosticRun.answers.map((a) => `${a.itemId}:${a.correct ? 'ok' : 'ko'}`),
      date: now,
    };
    await database.assessments.put(assessment);
    await database.sessions.update(sessionId, { status: 'completed', completedAt: now, updatedAt: now });
    await database.profile.update('me', { levelEstimate: result.estimate, levelSource: 'diagnostic', updatedAt: now });
    await awardXp(database, `diag:${sessionId}`, XP.diagnosticCompleted);
    return assessment;
  });
}
