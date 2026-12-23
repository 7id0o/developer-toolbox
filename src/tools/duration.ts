export interface DurationResult {
  from: Date;
  to: Date;
  /** Absolute difference in milliseconds. */
  milliseconds: number;
  /** True when the second date is earlier than the first date. */
  negative: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** ISO 8601 duration for the absolute difference, for example P3DT4H5M6S. */
  iso: string;
  /** Plain English summary, for example "3 days, 4 hours, 5 minutes, 6 seconds". */
  text: string;
}

function parseDate(input: string, label: string): Date {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error(`${label} is empty. Enter a date, for example 2024-01-01.`);
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error(`${label} looks like a Unix timestamp, not a date. Enter a date, for example 2024-01-01 or 2024-01-31T12:00:00Z.`);
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ${label.toLowerCase()}. Try an ISO 8601 date such as 2024-01-31T12:00:00Z.`);
  }
  return date;
}

/**
 * Difference between two dates. Uses fixed units (1 day = 24 hours, 1 hour = 60 minutes),
 * so the result is the exact elapsed time and does not depend on daylight saving changes.
 */
export function dateDuration(startInput: string, endInput: string): DurationResult {
  const start = parseDate(startInput, 'Start date');
  const end = parseDate(endInput, 'End date');
  const negative = end.getTime() < start.getTime();
  const milliseconds = Math.abs(end.getTime() - start.getTime());
  const days = Math.floor(milliseconds / 86_400_000);
  const hours = Math.floor((milliseconds % 86_400_000) / 3_600_000);
  const minutes = Math.floor((milliseconds % 3_600_000) / 60_000);
  const seconds = Math.floor((milliseconds % 60_000) / 1000);
  const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;
  return {
    from: negative ? end : start,
    to: negative ? start : end,
    milliseconds,
    negative,
    days,
    hours,
    minutes,
    seconds,
    iso: `P${days}DT${hours}H${minutes}M${seconds}S`,
    text: `${plural(days, 'day')}, ${plural(hours, 'hour')}, ${plural(minutes, 'minute')}, ${plural(seconds, 'second')}`,
  };
}

export function formatDuration(result: DurationResult): string {
  const lines: string[] = [];
  if (result.negative) lines.push('Note: the end date is before the start date. Absolute difference shown.');
  lines.push(
    `From: ${result.from.toISOString()}`,
    `To: ${result.to.toISOString()}`,
    `Difference: ${result.text}`,
    `ISO 8601 duration: ${result.iso}`,
  );
  return lines.join('\n');
}
