import { useLiveQuery } from 'dexie-react-hooks';
import { createContext, useContext } from 'react';
import { db } from '../db/database';
import { DEFAULT_SETTINGS } from '../db/repository';
import type { Profile, Settings } from '../db/types';

/** undefined = chargement ; null = aucun profil. */
export function useProfile(): Profile | null | undefined {
  return useLiveQuery(async () => (await db.profile.get('me')) ?? null);
}

export function useSettings(): Settings {
  return useLiveQuery(async () => (await db.settings.get('app')) ?? DEFAULT_SETTINGS) ?? DEFAULT_SETTINGS;
}

/** Fourni par la garde de route : le profil y est chargé une seule fois et tenu à jour en direct. */
export const ProfileContext = createContext<Profile | null>(null);

export function useRequiredProfile(): Profile {
  const profile = useContext(ProfileContext);
  if (!profile) throw new Error('useRequiredProfile must be used under RequireProfile');
  return profile;
}
