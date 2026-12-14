/**
 * Modèle de données d'English Academy (cf. docs/ARCHITECTURE.md).
 * Toutes les dates sont des chaînes ISO 8601. Les identifiants sont stables (UUID ou constantes).
 */

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const UI_LANGUAGES = ['fr', 'en'] as const;
export type UiLanguage = (typeof UI_LANGUAGES)[number];

export const LEARNING_GOALS = ['conversation', 'work', 'travel', 'media'] as const;
export type LearningGoal = (typeof LEARNING_GOALS)[number];

export const DAILY_MINUTES_OPTIONS = [10, 15, 20, 30, 45, 60] as const;

/** Origine de l'estimation de niveau : jamais « validée » sans preuve. */
export type LevelSource = 'self-declared' | 'diagnostic' | 'unknown';

export interface Profile {
  id: 'me';
  displayName: string;
  /** Estimation indicative ; null si inconnue. Ne constitue pas une certification CECRL. */
  levelEstimate: CefrLevel | null;
  levelSource: LevelSource;
  uiLanguage: UiLanguage;
  dailyMinutes: number;
  goals: LearningGoal[];
  accent: 'en-US';
  createdAt: string;
  updatedAt: string;
}

export type AiMode = 'offline' | 'manual-claude' | 'remote';

export interface Settings {
  id: 'app';
  /** voiceURI de la voix speechSynthesis choisie ; null = choix automatique en-US. */
  voiceURI: string | null;
  speechRate: number;
  /** Seul « offline » est actif en phase 1. Les autres modes sont documentés comme futurs. */
  aiMode: AiMode;
  reduceMotion: boolean;
  lastExportAt: string | null;
}

export interface Module {
  id: string;
  level: CefrLevel;
  title: string;
  objectives: string[];
  prerequisites: string[];
  contentVersion: number;
}

export type ExerciseType = 'mcq' | 'cloze' | 'reorder' | 'translation' | 'free-production';

export interface Exercise {
  id: string;
  moduleId: string;
  type: ExerciseType;
  prompt: string;
  acceptedAnswers: string[];
  explanation: string;
}

export type AttemptResult = 'correct' | 'incorrect' | 'self-assessed-ok' | 'self-assessed-review';

export interface Attempt {
  id: string;
  exerciseId: string;
  sessionId: string | null;
  response: string;
  result: AttemptResult;
  timestamp: string;
}

export type SessionStatus = 'in-progress' | 'completed' | 'abandoned';

export interface StudySession {
  id: string;
  /** Date locale AAAA-MM-JJ du début de séance. */
  date: string;
  activities: string[];
  activeSeconds: number;
  status: SessionStatus;
  startedAt: string;
  updatedAt: string;
}

export interface VocabularyItem {
  id: string;
  term: string;
  meaning: string;
  example: string;
  dueAt: string;
  intervalIndex: number;
  successCount: number;
  createdAt: string;
}

export interface Review {
  id: string;
  vocabularyId: string;
  result: 'success' | 'failure';
  date: string;
}

/** « Error » est réservé en JavaScript : l'entité s'appelle Mistake (table « mistakes »). */
export interface Mistake {
  id: string;
  original: string;
  correction: string;
  category: string;
  count: number;
  lastSeen: string;
}

export type SkillKey = 'reading' | 'writing' | 'listening' | 'speaking' | 'grammar' | 'vocabulary';

export interface Assessment {
  id: string;
  kind: 'diagnostic' | 'weekly' | 'monthly';
  /** Résultat par compétence ; null = compétence non testée. */
  skills: Partial<Record<SkillKey, number | null>>;
  evidence: string[];
  date: string;
}

export interface XPEvent {
  id: string;
  /** Identifiant de l'activité source : unique, ce qui empêche le double comptage lors d'une reprise. */
  sourceId: string;
  points: number;
  date: string;
  /** Date locale AAAA-MM-JJ, utilisée pour la série. */
  localDate: string;
}
