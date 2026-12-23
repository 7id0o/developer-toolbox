import { describe, expect, it } from 'vitest';
import {
  dateToTimestamp,
  nowDetails,
  SECONDS_THRESHOLD,
  timestampToDate,
} from '../../src/tools/timestamp';

describe('timestampToDate', () => {
  it('converts a known Unix timestamp in seconds', () => {
    const result = timestampToDate('1700000000');
    expect(result.unit).toBe('seconds');
    expect(result.iso).toBe('2023-11-14T22:13:20.000Z');
    expect(result.utc).toBe('Tue, 14 Nov 2023 22:13:20 GMT');
    expect(result.unixSeconds).toBe(1700000000);
    expect(result.unixMilliseconds).toBe(1700000000000);
  });

  it('converts milliseconds when the value is large', () => {
    const result = timestampToDate('1700000000000');
    expect(result.unit).toBe('milliseconds');
    expect(result.iso).toBe('2023-11-14T22:13:20.000Z');
  });

  it('handles zero and negative timestamps', () => {
    expect(timestampToDate('0').iso).toBe('1970-01-01T00:00:00.000Z');
    expect(timestampToDate('-1').iso).toBe('1969-12-31T23:59:59.000Z');
    expect(timestampToDate('0').unit).toBe('seconds');
  });

  it('uses the seconds/milliseconds boundary', () => {
    expect(SECONDS_THRESHOLD).toBe(1e11);
    expect(timestampToDate('99999999999').unit).toBe('seconds');
    expect(timestampToDate('100000000000').unit).toBe('milliseconds');
  });

  it('accepts decimals and surrounding whitespace', () => {
    const result = timestampToDate(' 1700000000.5 ');
    expect(result.unixMilliseconds).toBe(1700000000500);
  });

  it('provides UTC and local strings', () => {
    const result = timestampToDate('0');
    expect(typeof result.local).toBe('string');
    expect(result.local.length).toBeGreaterThan(0);
  });

  it('rejects empty, non-numeric and out-of-range input', () => {
    expect(() => timestampToDate('')).toThrow(/empty/);
    expect(() => timestampToDate('   ')).toThrow(/empty/);
    expect(() => timestampToDate('abc')).toThrow(/Not a Unix timestamp/);
    expect(() => timestampToDate('2024-01-01')).toThrow(/Not a Unix timestamp/);
    expect(() => timestampToDate('99999999999999999')).toThrow(/outside the supported date range/);
  });
});

describe('dateToTimestamp', () => {
  it('converts an ISO date to seconds and milliseconds', () => {
    const result = dateToTimestamp('2024-01-31T12:00:00Z');
    expect(result.unixSeconds).toBe(1706702400);
    expect(result.unixMilliseconds).toBe(1706702400000);
    expect(result.iso).toBe('2024-01-31T12:00:00.000Z');
  });

  it('converts a date-only ISO string as UTC', () => {
    expect(dateToTimestamp('2024-01-01').unixSeconds).toBe(1704067200);
  });

  it('rejects empty, invalid and numeric input', () => {
    expect(() => dateToTimestamp('')).toThrow(/empty/);
    expect(() => dateToTimestamp('not a date')).toThrow(/Invalid date/);
    expect(() => dateToTimestamp('1700000000')).toThrow(/Unix timestamp/);
  });
});

describe('nowDetails', () => {
  it('describes a given date', () => {
    const date = new Date('2024-06-15T08:30:00Z');
    expect(nowDetails(date).iso).toBe('2024-06-15T08:30:00.000Z');
    expect(nowDetails(date).unixSeconds).toBe(1718440200);
  });
});
