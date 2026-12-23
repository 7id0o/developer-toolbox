import { describe, expect, it } from 'vitest';
import { dateInfo } from '../../src/tools/dateinfo';

describe('date info and week number', () => {
  it('reports calendar details for a date', () => {
    const info = dateInfo('2024-01-01');
    expect(info).toContain('Date (UTC): 2024-01-01');
    expect(info).toContain('ISO 8601 (UTC): 2024-01-01T00:00:00.000Z');
    expect(info).toContain('Weekday: Monday');
    expect(info).toContain('ISO week: 2024-W01');
    expect(info).toContain('Day of year: 1 of 366');
    expect(info).toContain('Days left in year: 365');
    expect(info).toContain('Quarter: Q1');
    expect(info).toContain('Days in month: 31 (January)');
    expect(info).toContain('Leap year: yes');
    expect(info).toContain('Unix seconds: 1704067200');
  });

  it('handles edge weeks, leap years and end of year', () => {
    const start2021 = dateInfo('2021-01-01');
    expect(start2021).toContain('Weekday: Friday');
    expect(start2021).toContain('ISO week: 2020-W53');
    expect(start2021).toContain('Day of year: 1 of 365');
    expect(start2021).toContain('Days left in year: 364');
    expect(start2021).toContain('Leap year: no');

    const end2024 = dateInfo('2024-12-31');
    expect(end2024).toContain('ISO week: 2025-W01');
    expect(end2024).toContain('Day of year: 366 of 366');
    expect(end2024).toContain('Days left in year: 0');
    expect(end2024).toContain('Quarter: Q4');

    const leapDay = dateInfo('2024-02-29');
    expect(leapDay).toContain('Weekday: Thursday');
    expect(leapDay).toContain('Days in month: 29 (February)');
    expect(leapDay).toContain('Leap year: yes');
  });

  it('accepts ISO datetimes and rejects bad input', () => {
    const datetime = dateInfo('2024-01-31T12:00:00Z');
    expect(datetime).toContain('Date (UTC): 2024-01-31');
    expect(datetime).toContain('Unix seconds: 1706702400');
    expect(() => dateInfo('')).toThrow(/Enter a date/);
    expect(() => dateInfo('1700000000')).toThrow(/Unix timestamp/);
    expect(() => dateInfo('2023-02-29')).toThrow(/Invalid date/);
    expect(() => dateInfo('not a date')).toThrow(/Invalid date/);
  });
});
