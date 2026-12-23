/** Values with an absolute size below this are treated as seconds, not milliseconds. */
export const SECONDS_THRESHOLD = 1e11;

export interface TimestampDetails {
  date: Date;
  unit: 'seconds' | 'milliseconds';
  iso: string;
  utc: string;
  local: string;
  unixSeconds: number;
  unixMilliseconds: number;
}

const MAX_TIME_MS = 8.64e15;

function describe(date: Date, unit: 'seconds' | 'milliseconds'): TimestampDetails {
  return {
    date,
    unit,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    unixSeconds: Math.floor(date.getTime() / 1000),
    unixMilliseconds: date.getTime(),
  };
}

function fromMillis(ms: number, unit: 'seconds' | 'milliseconds'): TimestampDetails {
  if (!Number.isFinite(ms)) throw new Error('Enter a valid number or date.');
  if (Math.abs(ms) > MAX_TIME_MS) throw new Error('Value is outside the supported date range.');
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error('Value is outside the supported date range.');
  return describe(date, unit);
}

/**
 * Convert a Unix timestamp string to date details.
 * Integer values with |value| < 1e11 are treated as seconds; larger values as milliseconds.
 * Decimals and negatives are supported.
 */
export function timestampToDate(input: string): TimestampDetails {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a Unix timestamp.');
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error('Not a Unix timestamp. Use digits only (for example 1700000000).');
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) throw new Error('Value is outside the supported date range.');
  const unit: 'seconds' | 'milliseconds' = Math.abs(value) < SECONDS_THRESHOLD ? 'seconds' : 'milliseconds';
  const ms = unit === 'seconds' ? value * 1000 : value;
  return fromMillis(ms, unit);
}

/** Convert a date string (ISO 8601 and other formats accepted by Date) to timestamps. */
export function dateToTimestamp(input: string): TimestampDetails {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a date, for example 2024-01-31T12:00:00Z.');
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error('This looks like a Unix timestamp, not a date. Use the timestamp field instead.');
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date. Try an ISO 8601 value such as 2024-01-31T12:00:00Z.');
  }
  return describe(date, 'milliseconds');
}

/** Current time as timestamp details. */
export function nowDetails(now: Date = new Date()): TimestampDetails {
  return describe(now, 'milliseconds');
}
