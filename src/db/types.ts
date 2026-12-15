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
  /** L'apprenant a refusé la proposition de passer l'interface en anglais. */
  englishUiPromptDismissed: boolean;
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
  /** Leçon à laquelle appartient l'exercice (null : diagnostic). Ajouté au schéma v2. */
  lessonId: string | null;
  response: string;
  result: AttemptResult;
  /** Premier essai sur cet exercice dans la séance (la « reprise » d'une erreur n'en est pas un). Schéma v2. */
  firstTry: boolean;
  timestamp: string;
}

export type SessionStatus = 'in-progress' | 'completed' | 'abandoned';

export type SessionKind = 'lesson' | 'diagnostic';

/** Une étape de séance : une seule activité à la fois. */
export type SessionStep =
  | { type: 'intro' }
  | { type: 'vocabulary' }
  | { type: 'grammar' }
  | { type: 'exercise'; exerciseId: string; section: 'warmup' | 'practice' | 'transfer'; retry: boolean }
  | { type: 'summary' };

export interface ExerciseOutcome {
  /** Résultat du premier essai de la séance. */
  firstTry: AttemptResult;
  /** Réussi au final (après reprise éventuelle) ou auto-évalué « acquis ». */
  solved: boolean;
  lastResponse: string;
}

/** État sérialisable d'une séance de leçon : permet l'interruption et la reprise exacte. */
export interface LessonRunState {
  steps: SessionStep[];
  index: number;
  /** La réponse à l’étape courante est enregistrée et sa correction affichée (reprise exacte après rechargement). */
  answered: boolean;
  outcomes: Record<string, ExerciseOutcome>;
}

/** État sérialisable d'un diagnostic en cours. */
export interface DiagnosticRunState {
  answers: { itemId: string; correct: boolean; response: number | null }[];
}

export interface SessionScore {
  /** Exercices corrigés automatiquement (hors rappel et production libre). */
  autoTotal: number;
  autoFirstTryCorrect: number;
  selfAssessedOk: number;
  selfAssessedTotal: number;
}

export interface StudySession {
  id: string;
  kind: SessionKind;
  /** Leçon travaillée (null pour un diagnostic). */
  lessonId: string | null;
  /** Date locale AAAA-MM-JJ du début de séance. */
  date: string;
  activities: string[];
  activeSeconds: number;
  status: SessionStatus;
  lessonRun: LessonRunState | null;
  diagnosticRun: DiagnosticRunState | null;
  score: SessionScore | null;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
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
  /** Exercice d'origine, pour proposer une réutilisation ciblée (schéma v2 ; null si inconnu). */
  exerciseId: string | null;
  original: string;
  correction: string;
  category: string;
  count: number;
  lastSeen: string;
}

export type SkillKey = 'reading' | 'writing' | 'listening' | 'speaking' | 'grammar' | 'vocabulary';

/** Niveau atteint pour une compétence : « pre-A1 » = testé mais A1 non acquis ; null = non testé. */
export type SkillLevel = CefrLevel | 'pre-A1';

export interface SkillResult {
  level: SkillLevel;
  correct: number;
  asked: number;
  /** Justification : résultat par niveau testé, ex. { A1: '3/3', A2: '1/3' }. */
  byLevel: Partial<Record<CefrLevel, string>>;
}

export interface Assessment {
  id: string;
  kind: 'diagnostic' | 'weekly' | 'monthly';
  /** Score en % par compétence ; null = compétence non testée. */
  skills: Partial<Record<SkillKey, number | null>>;
  /** Détail par compétence testée (schéma v2). */
  results: Partial<Record<SkillKey, SkillResult>>;
  /** Estimation globale indicative ; null si aucun niveau acquis. Jamais une certification. */
  estimate: CefrLevel | null;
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
