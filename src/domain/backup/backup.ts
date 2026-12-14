import { db as defaultDb, USER_TABLES, type EnglishAcademyDB } from '../../db/database';
import { BACKUP_FORMAT, BACKUP_VERSION } from './constants';
import type { Backup } from './schema';

export const APP_VERSION = '0.1.0';

export async function exportBackup(database: EnglishAcademyDB = defaultDb, now = new Date()): Promise<Backup> {
  const data = Object.fromEntries(
    await Promise.all(USER_TABLES.map(async (name) => [name, await database.table(name).toArray()] as const)),
  ) as Backup['data'];
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), appVersion: APP_VERSION, data };
}

export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `english-academy-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.json`;
}

export function serializeBackup(backup: Backup): string {
  return JSON.stringify(backup, null, 2);
}

/** Remplace toutes les données personnelles par celles de la sauvegarde, en une transaction atomique. */
export async function restoreBackup(backup: Backup, database: EnglishAcademyDB = defaultDb): Promise<void> {
  const tables = USER_TABLES.map((name) => database.table(name));
  await database.transaction('rw', tables, async () => {
    for (const name of USER_TABLES) {
      const table = database.table(name);
      await table.clear();
      await table.bulkAdd(backup.data[name]);
    }
  });
}
