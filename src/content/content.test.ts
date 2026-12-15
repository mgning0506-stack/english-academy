import { describe, expect, it } from 'vitest';
import { normalizeAnswer } from '../domain/learning/answers';
import { allLessons, MODULES } from './catalog';
import { DIAGNOSTIC_ITEMS, DIAGNOSTIC_LEVELS, DIAGNOSTIC_SKILLS, PASSAGES } from './diagnostic';

describe('module content integrity', () => {
  for (const lesson of allLessons()) {
    describe(lesson.id, () => {
      it('has objectives, 5–8 vocabulary items, a grammar point and a transfer task', () => {
        expect(lesson.objectives.length).toBeGreaterThan(0);
        expect(lesson.vocabulary.length).toBeGreaterThanOrEqual(5);
        expect(lesson.vocabulary.length).toBeLessThanOrEqual(8);
        expect(lesson.grammar.examples.length).toBeGreaterThan(0);
        expect(lesson.transfer.type).toBe('free-production');
      });
      it('covers at least four exercise types and every exercise is well-formed', () => {
        const types = new Set(lesson.exercises.map((e) => e.type));
        expect(types.size).toBeGreaterThanOrEqual(4);
        for (const e of lesson.exercises) {
          expect(e.id.startsWith(lesson.id)).toBe(true);
          expect(e.explanation.fr && e.explanation.en, e.id).toBeTruthy();
          if (e.type === 'mcq') {
            expect(e.answer, e.id).toBeLessThan(e.choices.length);
            expect(new Set(e.choices).size, e.id).toBe(e.choices.length);
          }
          if (e.type === 'cloze') {
            expect(e.sentence.split('___').length, e.id).toBe(2);
            expect(e.accepted.length, e.id).toBeGreaterThan(0);
          }
          if (e.type === 'reorder') {
            // Les mots proposés, dans le bon ordre, doivent former la réponse attendue.
            const expectedWords = normalizeAnswer(e.accepted[0]!).split(' ').sort();
            const tokenWords = normalizeAnswer(e.tokens.join(' ')).split(' ').sort();
            expect(tokenWords, e.id).toEqual(expectedWords);
            expect(normalizeAnswer(e.tokens.join(' ')), `${e.id} is already in order`).not.toBe(normalizeAnswer(e.accepted[0]!));
          }
          if (e.type === 'translation') expect(e.accepted.length, e.id).toBeGreaterThan(0);
        }
      });
    });
  }
  it('has unique ids across the catalog', () => {
    const ids = MODULES.flatMap((m) => m.lessons.flatMap((l) => [...l.exercises, l.transfer].map((e) => e.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('diagnostic bank', () => {
  it('has three items per skill and level, with valid answers', () => {
    for (const skill of DIAGNOSTIC_SKILLS) {
      for (const level of DIAGNOSTIC_LEVELS) {
        expect(DIAGNOSTIC_ITEMS.filter((i) => i.skill === skill && i.level === level), `${skill} ${level}`).toHaveLength(3);
      }
    }
    for (const item of DIAGNOSTIC_ITEMS) {
      expect(item.answer).toBeLessThan(item.choices.length);
      if (item.skill === 'reading') expect(PASSAGES[item.passageId ?? '']?.level).toBe(item.level);
    }
    expect(new Set(DIAGNOSTIC_ITEMS.map((i) => i.id)).size).toBe(DIAGNOSTIC_ITEMS.length);
  });
});
