import { describe, expect, it } from 'vitest';
import { addDaysToLocalDate, toLocalDate } from './dates';
import { computeStreak, totalXp } from './streak';

describe('toLocalDate / addDaysToLocalDate', () => {
  it('formats the local calendar date, not UTC', () => {
    expect(toLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(toLocalDate(new Date(2026, 0, 6, 0, 1))).toBe('2026-01-06');
  });
  it('crosses month, year and DST boundaries', () => {
    expect(addDaysToLocalDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDaysToLocalDate('2028-03-01', -1)).toBe('2028-02-29');
    expect(addDaysToLocalDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToLocalDate('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDaysToLocalDate('2026-10-25', -1)).toBe('2026-10-24');
  });
});

describe('computeStreak', () => {
  const today = '2026-12-14';
  it('is 0 without activity', () => {
    expect(computeStreak([], today)).toBe(0);
  });
  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2026-12-12', '2026-12-13', '2026-12-14'], today)).toBe(3);
  });
  it('keeps the streak alive until the end of today if yesterday was active', () => {
    expect(computeStreak(['2026-12-12', '2026-12-13'], today)).toBe(2);
  });
  it('resets after a missed day', () => {
    expect(computeStreak(['2026-12-10', '2026-12-11', '2026-12-12'], today)).toBe(0);
    expect(computeStreak(['2026-12-10', '2026-12-12', '2026-12-13', '2026-12-14'], today)).toBe(3);
  });
  it('ignores duplicates (several activities the same day)', () => {
    expect(computeStreak(['2026-12-14', '2026-12-14', '2026-12-13'], today)).toBe(2);
  });
  it('works across a year boundary', () => {
    expect(computeStreak(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01')).toBe(3);
  });
});

describe('totalXp', () => {
  it('sums points', () => {
    expect(totalXp([])).toBe(0);
    expect(totalXp([{ points: 10 }, { points: 5 }])).toBe(15);
  });
});
