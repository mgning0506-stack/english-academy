import {
  DIAGNOSTIC_ITEMS,
  DIAGNOSTIC_LEVELS,
  DIAGNOSTIC_SKILLS,
  type DiagnosticItem,
  type DiagnosticSkill,
} from '../../content/diagnostic';
import type { CefrLevel, DiagnosticRunState, SkillLevel, SkillResult } from '../../db/types';

/**
 * Diagnostic adaptatif (03_LEARNING_ENGINE) : pour chaque compétence, difficulté croissante A1 → B2.
 * À chaque niveau, on pose jusqu’à 3 items : 2 bonnes réponses valident le niveau et on monte,
 * 2 erreurs arrêtent la branche (blocage répété). Le résultat est indicatif.
 */
const PASS = 2;
const FAIL = 2;

type Answer = DiagnosticRunState['answers'][number];

interface LevelTally {
  correct: number;
  wrong: number;
}

function tally(answers: Answer[], skill: DiagnosticSkill, level: CefrLevel): LevelTally {
  const ids = new Set(DIAGNOSTIC_ITEMS.filter((i) => i.skill === skill && i.level === level).map((i) => i.id));
  const relevant = answers.filter((a) => ids.has(a.itemId));
  return { correct: relevant.filter((a) => a.correct).length, wrong: relevant.filter((a) => !a.correct).length };
}

interface SkillProgress {
  done: boolean;
  /** Plus haut niveau validé, ou null. */
  passed: CefrLevel | null;
  /** Niveau en cours de test si la branche continue. */
  current: CefrLevel | null;
}

export function skillProgress(answers: Answer[], skill: DiagnosticSkill): SkillProgress {
  let passed: CefrLevel | null = null;
  for (const level of DIAGNOSTIC_LEVELS) {
    const t = tally(answers, skill, level);
    if (t.correct >= PASS) {
      passed = level;
      continue;
    }
    if (t.wrong >= FAIL) return { done: true, passed, current: null };
    return { done: false, passed, current: level };
  }
  return { done: true, passed, current: null };
}

/** Prochain item à poser, ou null si le diagnostic est terminé. */
export function nextDiagnosticItem(state: DiagnosticRunState): DiagnosticItem | null {
  const asked = new Set(state.answers.map((a) => a.itemId));
  for (const skill of DIAGNOSTIC_SKILLS) {
    const p = skillProgress(state.answers, skill);
    if (p.done || !p.current) continue;
    const item = DIAGNOSTIC_ITEMS.find((i) => i.skill === skill && i.level === p.current && !asked.has(i.id));
    if (item) return item;
  }
  return null;
}

export function answerDiagnostic(state: DiagnosticRunState, item: DiagnosticItem, response: number | null): DiagnosticRunState {
  if (state.answers.some((a) => a.itemId === item.id)) return state;
  return { answers: [...state.answers, { itemId: item.id, correct: response === item.answer, response }] };
}

/** Nombre maximal d’items restants (pour une barre de progression honnête). */
export function maxRemainingItems(state: DiagnosticRunState): number {
  let remaining = 0;
  for (const skill of DIAGNOSTIC_SKILLS) {
    const p = skillProgress(state.answers, skill);
    if (p.done || !p.current) continue;
    const startIndex = DIAGNOSTIC_LEVELS.indexOf(p.current);
    const t = tally(state.answers, skill, p.current);
    remaining += 3 - t.correct - t.wrong + (DIAGNOSTIC_LEVELS.length - startIndex - 1) * 3;
  }
  return remaining;
}

export interface DiagnosticResult {
  results: Record<DiagnosticSkill, SkillResult>;
  /** Estimation globale : niveau médian des trois compétences ; null si A1 n’est pas acquis. */
  estimate: CefrLevel | null;
  scores: Record<DiagnosticSkill, number>;
}

export function diagnosticResult(state: DiagnosticRunState): DiagnosticResult {
  const results = {} as Record<DiagnosticSkill, SkillResult>;
  const scores = {} as Record<DiagnosticSkill, number>;
  const rank = (l: SkillLevel) => (l === 'pre-A1' ? 0 : DIAGNOSTIC_LEVELS.indexOf(l) + 1);
  for (const skill of DIAGNOSTIC_SKILLS) {
    const p = skillProgress(state.answers, skill);
    const byLevel: SkillResult['byLevel'] = {};
    let correct = 0;
    let asked = 0;
    for (const level of DIAGNOSTIC_LEVELS) {
      const t = tally(state.answers, skill, level);
      if (t.correct + t.wrong === 0) continue;
      byLevel[level] = `${t.correct}/${t.correct + t.wrong}`;
      correct += t.correct;
      asked += t.correct + t.wrong;
    }
    results[skill] = { level: p.passed ?? 'pre-A1', correct, asked, byLevel };
    scores[skill] = asked === 0 ? 0 : Math.round((correct / asked) * 100);
  }
  const ranks = DIAGNOSTIC_SKILLS.map((s) => rank(results[s].level)).sort((a, b) => a - b);
  const median = ranks[1] ?? 0;
  return { results, scores, estimate: median === 0 ? null : (DIAGNOSTIC_LEVELS[median - 1] ?? null) };
}
