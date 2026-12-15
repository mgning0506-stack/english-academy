import type { CefrLevel, SkillKey } from '../db/types';

/** Texte de l'interface pédagogique, dans les deux langues d'interface. Le contenu d'apprentissage reste en anglais américain. */
export interface Localized {
  fr: string;
  en: string;
}

interface ExerciseBase {
  id: string;
  skill: SkillKey;
  /** Catégorie d'erreur, regroupée dans le carnet d'erreurs (ex. « be-present », « numbers »). */
  category: string;
  instruction: Localized;
  explanation: Localized;
}

export interface McqExercise extends ExerciseBase {
  type: 'mcq';
  question: string;
  choices: string[];
  answer: number;
}

/** Texte à trous : `___` marque l'emplacement unique de la réponse. */
export interface ClozeExercise extends ExerciseBase {
  type: 'cloze';
  sentence: string;
  accepted: string[];
  hint?: Localized;
}

export interface ReorderExercise extends ExerciseBase {
  type: 'reorder';
  /** Mots présentés dans le désordre (ordre d'affichage fixe, versionné). */
  tokens: string[];
  accepted: string[];
}

export interface TranslationExercise extends ExerciseBase {
  type: 'translation';
  /** Phrase source en français. */
  source: string;
  accepted: string[];
}

/** Production libre : pas de correction automatique ; réponse modèle et auto-évaluation explicite. */
export interface FreeProductionExercise extends ExerciseBase {
  type: 'free-production';
  model: string;
  checklist: Localized[];
}

export type ExerciseDef = McqExercise | ClozeExercise | ReorderExercise | TranslationExercise | FreeProductionExercise;

export interface VocabEntry {
  term: string;
  meaning: string;
  example: string;
}

export interface GrammarPoint {
  title: Localized;
  explanation: Localized;
  examples: string[];
  /** Tableau facultatif (ex. conjugaison) : en-têtes puis lignes. */
  table?: { head: string[]; rows: string[][] };
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: Localized;
  objectives: Localized[];
  vocabulary: VocabEntry[];
  grammar: GrammarPoint;
  exercises: ExerciseDef[];
  /** Tâche de transfert (production libre). */
  transfer: FreeProductionExercise;
}

export interface CourseModule {
  id: string;
  level: CefrLevel;
  title: Localized;
  objectives: Localized[];
  prerequisites: string[];
  contentVersion: number;
  lessons: Lesson[];
}
