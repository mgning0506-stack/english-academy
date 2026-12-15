import { z } from 'zod';
import { CEFR_LEVELS, LEARNING_GOALS, UI_LANGUAGES } from '../../db/types';

import { BACKUP_FORMAT, BACKUP_VERSION } from './constants';

const isoDate = z.iso.datetime({ offset: true });
const localDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const id = z.string().min(1).max(200);

export const profileSchema = z.object({
  id: z.literal('me'),
  displayName: z.string().max(80),
  levelEstimate: z.enum(CEFR_LEVELS).nullable(),
  levelSource: z.enum(['self-declared', 'diagnostic', 'unknown']),
  uiLanguage: z.enum(UI_LANGUAGES),
  dailyMinutes: z.number().int().min(5).max(240),
  goals: z.array(z.enum(LEARNING_GOALS)),
  accent: z.literal('en-US'),
  createdAt: isoDate,
  updatedAt: isoDate,
});

export const settingsSchema = z.object({
  id: z.literal('app'),
  voiceURI: z.string().nullable(),
  speechRate: z.number().min(0.5).max(2),
  aiMode: z.enum(['offline', 'manual-claude', 'remote']),
  reduceMotion: z.boolean(),
  lastExportAt: isoDate.nullable(),
  englishUiPromptDismissed: z.boolean(),
});

const attemptResult = z.enum(['correct', 'incorrect', 'self-assessed-ok', 'self-assessed-review']);

const attemptSchema = z.object({
  id,
  exerciseId: id,
  sessionId: id.nullable(),
  lessonId: id.nullable(),
  response: z.string(),
  result: attemptResult,
  firstTry: z.boolean(),
  timestamp: isoDate,
});

const stepSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('intro') }),
  z.object({ type: z.literal('vocabulary') }),
  z.object({ type: z.literal('grammar') }),
  z.object({
    type: z.literal('exercise'),
    exerciseId: id,
    section: z.enum(['warmup', 'practice', 'transfer']),
    retry: z.boolean(),
  }),
  z.object({ type: z.literal('summary') }),
]);

const sessionSchema = z.object({
  id,
  kind: z.enum(['lesson', 'diagnostic']),
  lessonId: id.nullable(),
  date: localDate,
  activities: z.array(z.string()),
  activeSeconds: z.number().int().min(0),
  status: z.enum(['in-progress', 'completed', 'abandoned']),
  lessonRun: z
    .object({
      steps: z.array(stepSchema),
      index: z.number().int().min(0),
      answered: z.boolean(),
      outcomes: z.record(
        z.string(),
        z.object({ firstTry: attemptResult, solved: z.boolean(), lastResponse: z.string() }),
      ),
    })
    .nullable(),
  diagnosticRun: z
    .object({
      answers: z.array(z.object({ itemId: id, correct: z.boolean(), response: z.number().int().nullable() })),
    })
    .nullable(),
  score: z
    .object({
      autoTotal: z.number().int().min(0),
      autoFirstTryCorrect: z.number().int().min(0),
      selfAssessedOk: z.number().int().min(0),
      selfAssessedTotal: z.number().int().min(0),
    })
    .nullable(),
  startedAt: isoDate,
  updatedAt: isoDate,
  completedAt: isoDate.nullable(),
});

const vocabularySchema = z.object({
  id,
  term: z.string().min(1),
  meaning: z.string(),
  example: z.string(),
  dueAt: isoDate,
  intervalIndex: z.number().int().min(0),
  successCount: z.number().int().min(0),
  createdAt: isoDate,
});

const reviewSchema = z.object({
  id,
  vocabularyId: id,
  result: z.enum(['success', 'failure']),
  date: isoDate,
});

const mistakeSchema = z.object({
  id,
  exerciseId: id.nullable(),
  original: z.string(),
  correction: z.string(),
  category: z.string(),
  count: z.number().int().min(1),
  lastSeen: isoDate,
});

const skillScore = z.number().min(0).max(100).nullable();
const assessmentSchema = z.object({
  id,
  kind: z.enum(['diagnostic', 'weekly', 'monthly']),
  skills: z
    .object({
      reading: skillScore,
      writing: skillScore,
      listening: skillScore,
      speaking: skillScore,
      grammar: skillScore,
      vocabulary: skillScore,
    })
    .partial(),
  results: z.record(
    z.string(),
    z.object({
      level: z.enum([...CEFR_LEVELS, 'pre-A1']),
      correct: z.number().int().min(0),
      asked: z.number().int().min(0),
      byLevel: z.record(z.string(), z.string()),
    }),
  ),
  estimate: z.enum(CEFR_LEVELS).nullable(),
  evidence: z.array(z.string()),
  date: isoDate,
});

const xpEventSchema = z.object({
  id,
  sourceId: id,
  points: z.number().int().min(0).max(1000),
  date: isoDate,
  localDate,
});

export const backupSchema = z
  .object({
    format: z.literal(BACKUP_FORMAT),
    version: z.literal(BACKUP_VERSION),
    exportedAt: isoDate,
    appVersion: z.string(),
    data: z.object({
      profile: z.array(profileSchema).max(1),
      settings: z.array(settingsSchema).max(1),
      attempts: z.array(attemptSchema),
      sessions: z.array(sessionSchema),
      vocabulary: z.array(vocabularySchema),
      reviews: z.array(reviewSchema),
      mistakes: z.array(mistakeSchema),
      assessments: z.array(assessmentSchema),
      xpEvents: z.array(xpEventSchema),
    }),
  })
  .superRefine((backup, ctx) => {
    const sources = new Set<string>();
    for (const e of backup.data.xpEvents) {
      if (sources.has(e.sourceId)) {
        ctx.addIssue({ code: 'custom', message: `XP en double pour ${e.sourceId}`, path: ['data', 'xpEvents'] });
      }
      sources.add(e.sourceId);
    }
  });

export type Backup = z.infer<typeof backupSchema>;
