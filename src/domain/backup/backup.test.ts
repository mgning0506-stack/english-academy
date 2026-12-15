import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, USER_TABLES, type EnglishAcademyDB } from '../../db/database';
import { createProfile, updateSettings } from '../../db/repository';
import { backupFileName, exportBackup, restoreBackup, serializeBackup } from './backup';
import { parseBackup } from './parse';

let db: EnglishAcademyDB;
beforeEach(async () => {
  db = createDatabase(`backup-${crypto.randomUUID()}`);
  await db.open();
});
afterEach(async () => {
  await db.delete();
});

const now = '2026-12-14T10:00:00.000Z';

async function seed(target: EnglishAcademyDB) {
  await createProfile(
    {
      displayName: 'Momo',
      levelEstimate: 'A2',
      levelSource: 'self-declared',
      uiLanguage: 'fr',
      dailyMinutes: 30,
      goals: ['travel'],
    },
    target,
  );
  await updateSettings({ speechRate: 0.9 }, target);
  await target.sessions.add({
    id: 's1',
    kind: 'lesson',
    lessonId: 'a1-1-l1',
    date: '2026-12-14',
    activities: ['warmup'],
    activeSeconds: 600,
    status: 'completed',
    lessonRun: {
      steps: [{ type: 'intro' }, { type: 'exercise', exerciseId: 'e1', section: 'practice', retry: false }, { type: 'summary' }],
      index: 2,
      answered: false,
      outcomes: { e1: { firstTry: 'incorrect', solved: true, lastResponse: 'I am Sam' } },
    },
    diagnosticRun: null,
    score: { autoTotal: 1, autoFirstTryCorrect: 0, selfAssessedOk: 0, selfAssessedTotal: 0 },
    startedAt: now,
    updatedAt: now,
    completedAt: now,
  });
  await target.vocabulary.add({
    id: 'v1',
    term: 'grocery store',
    meaning: 'épicerie',
    example: 'I went to the grocery store.',
    dueAt: now,
    intervalIndex: 0,
    successCount: 0,
    createdAt: now,
  });
  await target.xpEvents.add({ id: 'x1', sourceId: 's1', points: 20, date: now, localDate: '2026-12-14' });
  await target.mistakes.add({
    id: 'm1',
    exerciseId: 'e1',
    original: 'I have 20 years',
    correction: 'I am 20 years old',
    category: 'false-friend',
    count: 2,
    lastSeen: now,
  });
  await target.assessments.add({ id: 'a1', kind: 'diagnostic', skills: { reading: 60, speaking: null }, results: { reading: { level: 'A2', correct: 5, asked: 7, byLevel: { A1: '3/3', A2: '2/3', B1: '0/1' } } }, estimate: 'A2', evidence: ['q1'], date: now });
}

describe('backup export / import', () => {
  it('round-trips every personal table exactly', async () => {
    await seed(db);
    const backup = await exportBackup(db, new Date(now));
    const parsed = parseBackup(serializeBackup(backup));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.summary.profileName).toBe('Momo');
    expect(parsed.summary.counts).toMatchObject({ profile: 1, sessions: 1, vocabulary: 1, xpEvents: 1 });

    const target = createDatabase(`restore-${crypto.randomUUID()}`);
    await target.open();
    // Données préexistantes qui doivent être remplacées.
    await target.vocabulary.add({ ...backup.data.vocabulary[0]!, id: 'old', term: 'old' });
    await restoreBackup(parsed.backup, target);
    for (const table of USER_TABLES) {
      expect(await target.table(table).toArray(), table).toEqual(await db.table(table).toArray());
    }
    await target.delete();
  });

  it('exports an empty database as a valid backup', async () => {
    const parsed = parseBackup(serializeBackup(await exportBackup(db)));
    expect(parsed.ok).toBe(true);
  });

  it('rejects invalid JSON', () => {
    expect(parseBackup('{oops')).toMatchObject({ ok: false, reason: 'invalid-json' });
  });

  it('rejects a JSON that is not a backup', () => {
    expect(parseBackup('{"hello":1}')).toMatchObject({ ok: false, reason: 'not-a-backup' });
    expect(parseBackup('[]')).toMatchObject({ ok: false, reason: 'not-a-backup' });
  });

  it('rejects a backup from a newer app version', () => {
    expect(parseBackup('{"format":"english-academy-backup","version":99}')).toMatchObject({
      ok: false,
      reason: 'newer-version',
    });
  });

  it('rejects corrupted content and leaves the database untouched', async () => {
    await seed(db);
    const backup = await exportBackup(db);
    const broken = JSON.parse(serializeBackup(backup));
    broken.data.profile[0].uiLanguage = 'klingon';
    const result = parseBackup(JSON.stringify(broken));
    expect(result).toMatchObject({ ok: false, reason: 'invalid-content' });
    if (!result.ok) expect(result.details.join()).toContain('uiLanguage');
    expect(await db.profile.count()).toBe(1);
  });

  it('rejects duplicate XP sources', async () => {
    await seed(db);
    const backup = await exportBackup(db);
    backup.data.xpEvents.push({ ...backup.data.xpEvents[0]!, id: 'x2' });
    expect(parseBackup(serializeBackup(backup))).toMatchObject({ ok: false, reason: 'invalid-content' });
  });

  it('migrates a version 1 backup (phase 1) and restores it', async () => {
    const v1 = {
      format: 'english-academy-backup',
      version: 1,
      exportedAt: now,
      appVersion: '0.1.0',
      data: {
        profile: [
          {
            id: 'me', displayName: 'Old', levelEstimate: 'A1', levelSource: 'self-declared', uiLanguage: 'fr',
            dailyMinutes: 30, goals: ['work'], accent: 'en-US', createdAt: now, updatedAt: now,
          },
        ],
        settings: [{ id: 'app', voiceURI: null, speechRate: 1, aiMode: 'offline', reduceMotion: false, lastExportAt: now }],
        attempts: [{ id: 'a', exerciseId: 'e', sessionId: null, response: 'x', result: 'correct', timestamp: now }],
        sessions: [
          { id: 's', date: '2026-12-14', activities: [], activeSeconds: 60, status: 'completed', startedAt: now, updatedAt: now },
        ],
        vocabulary: [], reviews: [],
        mistakes: [{ id: 'm', original: 'a', correction: 'b', category: 'c', count: 1, lastSeen: now }],
        assessments: [], xpEvents: [],
      },
    };
    const parsed = parseBackup(JSON.stringify(v1));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup.version).toBe(2);
    expect(parsed.backup.data.sessions[0]).toMatchObject({ kind: 'lesson', lessonId: null, completedAt: now });
    expect(parsed.backup.data.attempts[0]).toMatchObject({ firstTry: true, lessonId: null });
    await restoreBackup(parsed.backup, db);
    expect((await db.settings.get('app'))?.englishUiPromptDismissed).toBe(false);
  });

  it('builds a dated file name', () => {
    expect(backupFileName(new Date(2026, 11, 14, 9, 5))).toBe('english-academy-backup-2026-12-14-0905.json');
  });
});
