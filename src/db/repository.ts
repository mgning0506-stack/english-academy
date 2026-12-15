import { db, type EnglishAcademyDB } from './database';
import type { Profile, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  voiceURI: null,
  speechRate: 1,
  aiMode: 'offline',
  reduceMotion: false,
  lastExportAt: null,
  englishUiPromptDismissed: false,
};

export type ProfileInput = Omit<Profile, 'id' | 'accent' | 'createdAt' | 'updatedAt'>;

export async function createProfile(input: ProfileInput, database: EnglishAcademyDB = db): Promise<Profile> {
  const now = new Date().toISOString();
  const profile: Profile = { ...input, id: 'me', accent: 'en-US', createdAt: now, updatedAt: now };
  await database.transaction('rw', database.profile, database.settings, async () => {
    await database.profile.put(profile);
    if (!(await database.settings.get('app'))) await database.settings.put(DEFAULT_SETTINGS);
  });
  return profile;
}

export async function updateProfile(
  changes: Partial<ProfileInput>,
  database: EnglishAcademyDB = db,
): Promise<void> {
  const updated = await database.profile.update('me', { ...changes, updatedAt: new Date().toISOString() });
  if (updated === 0) throw new Error('Profile not found');
}

export async function getSettings(database: EnglishAcademyDB = db): Promise<Settings> {
  return (await database.settings.get('app')) ?? DEFAULT_SETTINGS;
}

export async function updateSettings(
  changes: Partial<Omit<Settings, 'id'>>,
  database: EnglishAcademyDB = db,
): Promise<void> {
  const current = await getSettings(database);
  await database.settings.put({ ...current, ...changes, id: 'app' });
}

/** Supprime toute la base locale. L'appelant doit avoir obtenu une confirmation explicite. */
export async function deleteAllData(database: EnglishAcademyDB = db): Promise<void> {
  await database.delete();
}
