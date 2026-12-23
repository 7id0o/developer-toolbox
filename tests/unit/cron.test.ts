import { describe, expect, it } from 'vitest';
import { explainCron, formatCronTime, nextCronRuns, parseCron } from '../../src/tools/cron';

const pad = (value: number) => String(value).padStart(2, '0');
const local = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;

describe('parseCron', () => {
  it('parses wildcards, lists, ranges, steps and names', () => {
    const cron = parseCron('*/15 9-17 * JAN-MAR MON-FRI');
    expect(cron.minute.values).toEqual([0, 15, 30, 45]);
    expect(cron.minute.wildcard).toBe(true);
    expect(cron.hour.values).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(cron.hour.wildcard).toBe(false);
    expect(cron.dayOfMonth).toMatchObject({ values: Array.from({ length: 31 }, (_, i) => i + 1), wildcard: true });
    expect(cron.month.values).toEqual([1, 2, 3]);
    expect(cron.dayOfWeek.values).toEqual([1, 2, 3, 4, 5]);
  });

  it('accepts lists, steps with a start and normalizes Sunday 7 to 0', () => {
    expect(parseCron('1,2,3 5/6 1,15 * 7').minute.values).toEqual([1, 2, 3]);
    expect(parseCron('1,2,3 5/6 1,15 * 7').hour.values).toEqual([5, 11, 17, 23]);
    expect(parseCron('0 0 * * 7').dayOfWeek.values).toEqual([0]);
    expect(parseCron('0 0 * * 5-7').dayOfWeek.values).toEqual([0, 5, 6]);
  });

  it('rejects malformed expressions with field-specific errors', () => {
    expect(() => parseCron('')).toThrow(/empty/);
    expect(() => parseCron('* * * *')).toThrow(/5 fields/);
    expect(() => parseCron('60 * * * *')).toThrow(/Minute field/);
    expect(() => parseCron('* 24 * * *')).toThrow(/Hour field/);
    expect(() => parseCron('* * 0 * *')).toThrow(/Day of month field/);
    expect(() => parseCron('* * * 13 *')).toThrow(/Month field/);
    expect(() => parseCron('* * * * 8')).toThrow(/Day of week field/);
    expect(() => parseCron('*/0 * * * *')).toThrow(/Step/);
    expect(() => parseCron('5-1 * * * *')).toThrow(/greater than/);
    expect(() => parseCron('1-2-3 * * * *')).toThrow(/Invalid range/);
    expect(() => parseCron('abc * * * *')).toThrow(/Invalid value/);
  });
});

describe('nextCronRuns', () => {
  it('finds the next weekdays at 09:00', () => {
    const from = new Date(2024, 0, 1, 8, 30);
    const runs = nextCronRuns('0 9 * * 1-5', from, 3);
    expect(runs.map(local)).toEqual(['2024-01-01 09:00', '2024-01-02 09:00', '2024-01-03 09:00']);
  });

  it('starts after the current minute and handles every 15 minutes', () => {
    const from = new Date(2024, 0, 1, 10, 7, 30);
    const runs = nextCronRuns('*/15 * * * *', from, 4);
    expect(runs.map(local)).toEqual(['2024-01-01 10:15', '2024-01-01 10:30', '2024-01-01 10:45', '2024-01-01 11:00']);
  });

  it('finds leap days and specific dates', () => {
    const runs = nextCronRuns('0 0 29 2 *', new Date(2023, 5, 1), 2);
    expect(runs.map((date) => date.getFullYear())).toEqual([2024, 2028]);
    expect(runs.every((date) => date.getMonth() === 1 && date.getDate() === 29 && date.getHours() === 0)).toBe(true);
  });

  it('uses OR semantics when both day fields are restricted', () => {
    // 1st of the month OR any Monday, at 00:00.
    const runs = nextCronRuns('0 0 1 * 1', new Date(2024, 0, 1, 12, 0), 4);
    expect(runs.map(local)).toEqual(['2024-01-08 00:00', '2024-01-15 00:00', '2024-01-22 00:00', '2024-01-29 00:00']);
  });

  it('rejects impossible dates and invalid counts', () => {
    expect(() => nextCronRuns('0 0 31 2 *', new Date(2024, 0, 1), 1)).toThrow(/No matching run was found/);
    expect(() => nextCronRuns('* * * * *', new Date(), 0)).toThrow(/Count must be/);
  });
});

describe('explainCron and formatCronTime', () => {
  it('prints fields and next runs', () => {
    const text = explainCron('*/15 9-17 * * 1-5', new Date(2024, 0, 1, 8, 30), 2);
    expect(text).toContain('Expression: */15 9-17 * * 1-5');
    expect(text).toContain('Minute: */15 (0, 15, 30, 45)');
    expect(text).toContain('Hour: 9-17 (9, 10, 11, 12, 13, 14, 15, 16, 17)');
    expect(text).toContain('Day of month: * (every day of the month)');
    expect(text).toContain('Day of week: 1-5 (1, 2, 3, 4, 5)');
    expect(text).toContain('Next runs (local time):');
    expect(text).toContain('2024-01-01 09:00');
    expect(text).toContain('2024-01-01 09:15');
  });

  it('formats local times with zero padding', () => {
    expect(formatCronTime(new Date(2024, 0, 2, 9, 5))).toBe('2024-01-02 09:05');
  });
});
