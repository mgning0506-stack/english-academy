import { USER_TABLES } from '../../db/database';
import { BACKUP_FORMAT, BACKUP_VERSION } from './constants';
import { backupSchema, type Backup } from './schema';

export type ParseResult =
  | { ok: true; backup: Backup; summary: BackupSummary }
  | { ok: false; reason: 'invalid-json' | 'not-a-backup' | 'newer-version' | 'invalid-content'; details: string[] };

export interface BackupSummary {
  exportedAt: string;
  appVersion: string;
  profileName: string | null;
  counts: Record<(typeof USER_TABLES)[number], number>;
}

type Row = Record<string, unknown>;

/**
 * Migre une sauvegarde d'une version antérieure vers BACKUP_VERSION, étape par étape.
 * v1 → v2 (phase 2) : mêmes valeurs par défaut que la migration IndexedDB v2.
 */
export function migrateBackup(raw: Row): Row {
  let backup = raw;
  if (backup.version === 1) {
    const data = (backup.data ?? {}) as Record<string, Row[] | undefined>;
    const map = (rows: Row[] | undefined, fill: (r: Row) => Row) => (Array.isArray(rows) ? rows.map(fill) : rows);
    backup = {
      ...backup,
      version: 2,
      data: {
        ...data,
        settings: map(data.settings, (s) => ({ englishUiPromptDismissed: false, ...s })),
        attempts: map(data.attempts, (a) => ({ lessonId: null, firstTry: true, ...a })),
        sessions: map(data.sessions, (s) => ({
          kind: 'lesson',
          lessonId: null,
          lessonRun: null,
          diagnosticRun: null,
          score: null,
          completedAt: s.status === 'completed' ? s.updatedAt : null,
          ...s,
        })),
        mistakes: map(data.mistakes, (m) => ({ exerciseId: null, ...m })),
        assessments: map(data.assessments, (a) => ({ results: {}, estimate: null, ...a })),
      },
    };
  }
  return backup;
}

export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid-json', details: [] };
  }
  if (typeof raw !== 'object' || raw === null || (raw as { format?: unknown }).format !== BACKUP_FORMAT) {
    return { ok: false, reason: 'not-a-backup', details: [] };
  }
  const version = (raw as { version?: unknown }).version;
  if (typeof version === 'number' && version > BACKUP_VERSION) {
    return { ok: false, reason: 'newer-version', details: [`v${version}`] };
  }
  const result = backupSchema.safeParse(migrateBackup(raw as Record<string, unknown>));
  if (!result.success) {
    return {
      ok: false,
      reason: 'invalid-content',
      details: result.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  const backup = result.data;
  const counts = Object.fromEntries(USER_TABLES.map((t) => [t, backup.data[t].length])) as BackupSummary['counts'];
  return {
    ok: true,
    backup,
    summary: {
      exportedAt: backup.exportedAt,
      appVersion: backup.appVersion,
      profileName: backup.data.profile[0]?.displayName ?? null,
      counts,
    },
  };
}

