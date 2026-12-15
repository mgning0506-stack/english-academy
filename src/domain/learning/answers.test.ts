import { describe, expect, it } from 'vitest';
import { getExercise } from '../../content/catalog';
import { checkAnswer, matchesAccepted, normalizeAnswer } from './answers';

describe('normalizeAnswer', () => {
  it('ignores case, punctuation, extra spaces and typographic apostrophes', () => {
    expect(normalizeAnswer('  What’s   your NAME?! ')).toBe('what is your name');
    expect(normalizeAnswer("What's your name")).toBe('what is your name');
  });
  it('expands common contractions', () => {
    expect(normalizeAnswer('I’m not')).toBe('i am not');
    expect(normalizeAnswer("We aren't")).toBe('we are not');
    expect(normalizeAnswer('He isn’t')).toBe('he is not');
    expect(normalizeAnswer("She's 32")).toBe('she is 32');
  });
  it('keeps hyphens in numbers and does not fix spelling', () => {
    expect(normalizeAnswer('thirty-two')).toBe('thirty-two');
    expect(matchesAccepted('freind', ['friend'])).toBe(false);
  });
  it('never accepts an empty answer', () => {
    expect(matchesAccepted('   ', [''])).toBe(false);
  });
});

describe('checkAnswer on real content', () => {
  const ex = (id: string) => {
    const e = getExercise(id);
    if (!e) throw new Error(id);
    return e;
  };
  it('accepts contraction variants in translations', () => {
    expect(checkAnswer(ex('a1-1-l2-e10'), "we're not canadian").correct).toBe(true);
    expect(checkAnswer(ex('a1-1-l2-e10'), 'We are not Canadian').correct).toBe(true);
    expect(checkAnswer(ex('a1-1-l2-e10'), 'We aren’t Canadians.').correct).toBe(false);
  });
  it('accepts I am / I’m in a cloze', () => {
    expect(checkAnswer(ex('a1-1-l1-e04'), 'i am').correct).toBe(true);
    expect(checkAnswer(ex('a1-1-l1-e04'), "I'm").correct).toBe(true);
    expect(checkAnswer(ex('a1-1-l1-e04'), 'I').correct).toBe(false);
  });
  it('rejects the classic French calque for age', () => {
    expect(checkAnswer(ex('a1-1-l3-e10'), 'She has 32 years.').correct).toBe(false);
    expect(checkAnswer(ex('a1-1-l3-e10'), "she's 32 years old").correct).toBe(true);
  });
  it('checks MCQ by original index', () => {
    const e = ex('a1-1-l1-e01');
    expect(checkAnswer(e, '0')).toEqual({ correct: true, expected: 'Good morning!' });
    expect(checkAnswer(e, '1').correct).toBe(false);
  });
  it('accepts a reordered sentence regardless of final punctuation', () => {
    expect(checkAnswer(ex('a1-1-l4-e07'), 'Can you repeat that please').correct).toBe(true);
    expect(checkAnswer(ex('a1-1-l4-e07'), 'You can repeat that please').correct).toBe(false);
  });
  it('refuses to auto-check free production', () => {
    expect(() => checkAnswer(ex('a1-1-l1-t01'), 'Hi')).toThrow();
  });
});
