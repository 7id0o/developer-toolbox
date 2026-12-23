import { describe, expect, it } from 'vitest';
import { dateDuration, formatDuration } from '../../src/tools/duration';

describe('dateDuration', () => {
  it('calculates elapsed days, hours, minutes and seconds', () => {
    const result = dateDuration('2024-01-01T00:00:00Z', '2024-01-04T05:06:07Z');
    expect(result).toMatchObject({
      negative: false,
      milliseconds: 3 * 86_400_000 + 5 * 3_600_000 + 6 * 60_000 + 7000,
      days: 3,
      hours: 5,
      minutes: 6,
      seconds: 7,
      iso: 'P3DT5H6M7S',
      text: '3 days, 5 hours, 6 minutes, 7 seconds',
    });
  });

  it('returns zero for equal dates and handles single units', () => {
    expect(dateDuration('2024-01-01', '2024-01-01')).toMatchObject({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      iso: 'P0DT0H0M0S',
      negative: false,
    });
    expect(dateDuration('2024-01-01T00:00:00Z', '2024-01-01T01:00:01Z').text).toBe('0 days, 1 hour, 0 minutes, 1 second');
  });

  it('swaps reversed dates and marks the result as negative', () => {
    const result = dateDuration('2024-01-03T00:00:00Z', '2024-01-01T00:00:00Z');
    expect(result.negative).toBe(true);
    expect(result.days).toBe(2);
    expect(result.from.toISOString()).toBe('2024-01-01T00:00:00.000Z');
    expect(result.to.toISOString()).toBe('2024-01-03T00:00:00.000Z');
    expect(formatDuration(result)).toContain('end date is before the start date');
  });

  it('handles leap days and a range of years', () => {
    const result = dateDuration('2024-02-28', '2024-03-01');
    expect(result.days).toBe(2);
    const year = dateDuration('2024-01-01T00:00:00Z', '2025-01-01T00:00:00Z');
    expect(year.days).toBe(366);
  });

  it('rejects empty, timestamp-like and invalid dates', () => {
    expect(() => dateDuration('', '2024-01-01')).toThrow(/Start date is empty/);
    expect(() => dateDuration('2024-01-01', '')).toThrow(/End date is empty/);
    expect(() => dateDuration('1700000000', '2024-01-01')).toThrow(/looks like a Unix timestamp/);
    expect(() => dateDuration('not a date', '2024-01-01')).toThrow(/Invalid start date/);
    expect(() => dateDuration('2024-01-01', 'nope')).toThrow(/Invalid end date/);
  });
});
