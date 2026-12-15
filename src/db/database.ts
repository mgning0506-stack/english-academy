import Dexie, { type EntityTable } from 'dexie';
import type {
  Assessment,
  Attempt,
  Exercise,
  Mistake,
  Module,
  Profile,
  Review,
  Settings,
  StudySession,
  VocabularyItem,
  XPEvent,
} from './types';

export const DB_NAME = 'english-academy';

/**
 * Version du schéma IndexedDB. Toute modification passe par une nouvelle
 * version déclarée dans `applySchema` avec, si besoin, une fonction `upgrade`
 * qui préserve les données existantes. Ne jamais modifier une version publiée.
 */
export const DB_SCHEMA_VERSION = 2;

export type EnglishAcademyDB = Dexie & {
  profile: EntityTable<Profile, 'id'>;
  settings: EntityTable<Settings, 'id'>;
  modules: EntityTable<Module, 'id'>;
  exercises: EntityTable<Exercise, 'id'>;
  attempts: EntityTable<Attempt, 'id'>;
  sessions: EntityTable<StudySession, 'id'>;
  vocabulary: EntityTable<VocabularyItem, 'id'>;
  reviews: EntityTable<Review, 'id'>;
  mistakes: EntityTable<Mistake, 'id'>;
  assessments: EntityTable<Assessment, 'id'>;
  xpEvents: EntityTable<XPEvent, 'id'>;
};

/** Tables contenant les données personnelles (exportées et importées). */
export const USER_TABLES = [
  'profile',
  'settings',
  'attempts',
  'sessions',
  'vocabulary',
  'reviews',
  'mistakes',
  'assessments',
  'xpEvents',
] as const;
export type UserTableName = (typeof USER_TABLES)[number];

/** Déclare toutes les versions du schéma. `upTo` sert uniquement aux tests de migration. */
export function applySchema(db: Dexie, upTo: number = DB_SCHEMA_VERSION): void {
  db.version(1).stores({
    profile: 'id',
    settings: 'id',
    modules: 'id, level',
    exercises: 'id, moduleId, type',
    attempts: 'id, exerciseId, sessionId, timestamp',
    sessions: 'id, date, status',
    vocabulary: 'id, term, dueAt',
    reviews: 'id, vocabularyId, date',
    mistakes: 'id, category, lastSeen',
    assessments: 'id, kind, date',
    xpEvents: 'id, &sourceId, localDate',
  });
  if (upTo < 2) return;
  // v2 (phase 2) : séances de leçon et de diagnostic, état de reprise, premier essai.
  db.version(2)
    .stores({
      attempts: 'id, exerciseId, sessionId, lessonId, timestamp',
      sessions: 'id, date, status, kind, lessonId',
      mistakes: 'id, exerciseId, category, lastSeen',
    })
    .upgrade(async (tx) => {
      await tx
        .table('sessions')
        .toCollection()
        .modify((s: Record<string, unknown>) => {
          s.kind ??= 'lesson';
          s.lessonId ??= null;
          s.lessonRun ??= null;
          s.diagnosticRun ??= null;
          s.score ??= null;
          s.completedAt ??= s.status === 'completed' ? s.updatedAt : null;
        });
      await tx
        .table('attempts')
        .toCollection()
        .modify((a: Record<string, unknown>) => {
          a.lessonId ??= null;
          a.firstTry ??= true;
        });
      await tx
        .table('mistakes')
        .toCollection()
        .modify((m: Record<string, unknown>) => {
          m.exerciseId ??= null;
        });
      await tx
        .table('assessments')
        .toCollection()
        .modify((a: Record<string, unknown>) => {
          a.results ??= {};
          a.estimate ??= null;
        });
      await tx
        .table('settings')
        .toCollection()
        .modify((s: Record<string, unknown>) => {
          s.englishUiPromptDismissed ??= false;
        });
    });
}

export function createDatabase(name: string = DB_NAME): EnglishAcademyDB {
  const db = new Dexie(name) as EnglishAcademyDB;
  applySchema(db);
  return db;
}

export const db = createDatabase();
