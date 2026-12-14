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
export const DB_SCHEMA_VERSION = 1;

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

function applySchema(db: Dexie): void {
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
  // Exemple pour une future migration :
  // db.version(2).stores({ ... }).upgrade(async (tx) => { ... });
}

export function createDatabase(name: string = DB_NAME): EnglishAcademyDB {
  const db = new Dexie(name) as EnglishAcademyDB;
  applySchema(db);
  return db;
}

export const db = createDatabase();
