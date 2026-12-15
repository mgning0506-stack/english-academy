import type { ExerciseDef } from '../../content/types';

/**
 * Normalisation des réponses écrites : tolère la casse, la ponctuation, les espaces,
 * les apostrophes typographiques et les contractions usuelles (I’m = I am).
 * Elle ne corrige PAS l’orthographe : « freind » reste faux.
 */
const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'],
  [/\b(you|we|they)'re\b/g, '$1 are'],
  [/\b(he|she|it|that|what|where|who|how|there)'s\b/g, '$1 is'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\b(i|you|he|she|it|we|they)'ll\b/g, '$1 will'],
  [/\b(i|you|we|they)'ve\b/g, '$1 have'],
  [/\b(i|you|he|she|it|we|they)'d\b/g, '$1 would'],
];

export function normalizeAnswer(text: string): string {
  let s = text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[‐-―]/g, '-');
  for (const [pattern, replacement] of CONTRACTIONS) s = s.replace(pattern, replacement);
  return s
    .replace(/[^a-z0-9'\- ]+/g, ' ') // ponctuation (le trait d’union est gardé : thirty-two)
    .replace(/(^|\s)'|'(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesAccepted(response: string, accepted: string[]): boolean {
  const r = normalizeAnswer(response);
  if (r === '') return false;
  return accepted.some((a) => normalizeAnswer(a) === r);
}

export type CheckResult = { correct: boolean; expected: string };

/** Vérifie une réponse d’exercice corrigé automatiquement. La production libre n’est jamais corrigée ici. */
export function checkAnswer(exercise: ExerciseDef, response: string): CheckResult {
  switch (exercise.type) {
    case 'mcq': {
      const expected = exercise.choices[exercise.answer] ?? '';
      return { correct: response === String(exercise.answer), expected };
    }
    case 'cloze':
    case 'reorder':
    case 'translation':
      return { correct: matchesAccepted(response, exercise.accepted), expected: exercise.accepted[0] ?? '' };
    case 'free-production':
      throw new Error('Free production is self-assessed, never auto-checked');
  }
}

/** Phrase complète du texte à trous, avec la réponse attendue. */
export function fillCloze(sentence: string, answer: string): string {
  return sentence.replace('___', answer);
}
