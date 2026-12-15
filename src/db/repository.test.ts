import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Dexie from 'dexie';
import { applySchema, createDatabase, DB_SCHEMA_VERSION, type EnglishAcademyDB } from './database';
import { createProfile, deleteAllData, DEFAULT_SETTINGS, getSettings, updateProfile, updateSettings } from './repository';

let db: EnglishAcademyDB;
let name: string;

beforeEach(async () => {
  name = `test-${crypto.randomUUID()}`;
  db = createDatabase(name);
  await db.open();
});
afterEach(async () => {
  if (db.isOpen()) await db.delete();
});

const input = {
  displayName: 'Momo',
  levelEstimate: 'A1' as const,
  levelSource: 'self-declared' as const,
  uiLanguage: 'fr' as const,
  dailyMinutes: 30,
  goals: ['conversation' as const, 'work' as const],
};

describe('database schema', () => {
  it('opens at the declared schema version', () => {
    expect(db.verno).toBe(DB_SCHEMA_VERSION);
  });
  it('refuses two XP events for the same source (no double counting on resume)', async () => {
    const base = { points: 10, date: new Date().toISOString(), localDate: '2026-12-14' };
    await db.xpEvents.add({ id: 'a', sourceId: 'session-1', ...base });
    await expect(db.xpEvents.add({ id: 'b', sourceId: 'session-1', ...base })).rejects.toThrow();
    expect(await db.xpEvents.count()).toBe(1);
  });
});

describe('migration v1 → v2', () => {
  it('upgrades phase 1 data without loss', async () => {
    const dbName = `migrate-${crypto.randomUUID()}`;
    const v1 = new Dexie(dbName);
    applySchema(v1, 1);
    const now = new Date().toISOString();
    await v1.table('profile').put({ id: 'me', displayName: 'Momo', levelEstimate: 'A1', levelSource: 'self-declared', uiLanguage: 'fr', dailyMinutes: 30, goals: [], accent: 'en-US', createdAt: now, updatedAt: now });
    await v1.table('settings').put({ ...DEFAULT_SETTINGS, englishUiPromptDismissed: undefined });
    await v1.table('sessions').put({ id: 's1', date: '2026-12-14', activities: [], activeSeconds: 120, status: 'completed', startedAt: now, updatedAt: now });
    await v1.table('attempts').put({ id: 'a1', exerciseId: 'e', sessionId: 's1', response: 'x', result: 'correct', timestamp: now });
    v1.close();

    const v2 = createDatabase(dbName);
    await v2.open();
    expect(v2.verno).toBe(2);
    expect((await v2.profile.get('me'))?.displayName).toBe('Momo');
    expect(await v2.sessions.get('s1')).toMatchObject({ kind: 'lesson', lessonId: null, lessonRun: null, completedAt: now, activeSeconds: 120 });
    expect(await v2.attempts.get('a1')).toMatchObject({ firstTry: true, lessonId: null });
    expect((await v2.settings.get('app'))?.englishUiPromptDismissed).toBe(false);
    expect(await v2.sessions.where('kind').equals('lesson').count()).toBe(1);
    await v2.delete();
  });
});

describe('profile repository', () => {
  it('creates a profile and default settings', async () => {
    const p = await createProfile(input, db);
    expect(p.id).toBe('me');
    expect(p.accent).toBe('en-US');
    expect(await db.profile.get('me')).toEqual(p);
    expect(await getSettings(db)).toEqual(DEFAULT_SETTINGS);
  });

  it('persists across a reopen of the database (simulated reload)', async () => {
    await createProfile(input, db);
    db.close();
    const reopened = createDatabase(name);
    const p = await reopened.profile.get('me');
    expect(p?.displayName).toBe('Momo');
    expect(p?.goals).toEqual(['conversation', 'work']);
    reopened.close();
    await db.open();
  });

  it('updates a profile and bumps updatedAt', async () => {
    const p = await createProfile(input, db);
    await new Promise((r) => setTimeout(r, 5));
    await updateProfile({ dailyMinutes: 45, uiLanguage: 'en' }, db);
    const updated = await db.profile.get('me');
    expect(updated?.dailyMinutes).toBe(45);
    expect(updated?.uiLanguage).toBe('en');
    expect(updated!.updatedAt > p.updatedAt).toBe(true);
    expect(updated?.createdAt).toBe(p.createdAt);
  });

  it('fails to update a missing profile', async () => {
    await expect(updateProfile({ dailyMinutes: 10 }, db)).rejects.toThrow();
  });

  it('merges settings updates', async () => {
    await updateSettings({ speechRate: 0.8 }, db);
    await updateSettings({ voiceURI: 'x' }, db);
    expect(await getSettings(db)).toMatchObject({ speechRate: 0.8, voiceURI: 'x', aiMode: 'offline' });
  });

  it('deletes everything', async () => {
    await createProfile(input, db);
    await deleteAllData(db);
    const fresh = createDatabase(name);
    expect(await fresh.profile.count()).toBe(0);
    await fresh.delete();
  });
});
