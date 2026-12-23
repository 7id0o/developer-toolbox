export interface CronField {
  raw: string;
  values: number[];
  wildcard: boolean;
}

export interface ParsedCron {
  minute: CronField;
  hour: CronField;
  dayOfMonth: CronField;
  month: CronField;
  dayOfWeek: CronField;
}

const MONTH_NAMES: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

const DAY_NAMES: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
};

const FIELDS = ['Minute', 'Hour', 'Day of month', 'Month', 'Day of week'] as const;

function parseToken(token: string, min: number, max: number, names?: Record<string, number>): number {
  if (token === '') throw new Error('Empty value.');
  if (names) {
    const named = names[token.toUpperCase()];
    if (named !== undefined) return named;
  }
  if (!/^\d+$/.test(token)) throw new Error(`Invalid value "${token}".`);
  const value = Number(token);
  if (value < min || value > max) throw new Error(`Value ${value} is outside the range ${min}-${max}.`);
  return value;
}

function parseField(raw: string, min: number, max: number, names?: Record<string, number>): number[] {
  const values = new Set<number>();
  for (const part of raw.split(',')) {
    const pieces = part.split('/');
    if (pieces.length > 2) throw new Error(`Invalid step syntax "${part}".`);
    const [rangePart = '', stepPart] = pieces as [string, string | undefined];
    let step = 1;
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart) || Number(stepPart) < 1) throw new Error(`Step "${stepPart}" must be a positive whole number.`);
      step = Number(stepPart);
    }
    let start: number;
    let end: number;
    try {
      if (rangePart === '*') {
        start = min;
        end = max;
      } else if (rangePart.includes('-')) {
        const bounds = rangePart.split('-');
        if (bounds.length !== 2) throw new Error(`Invalid range "${rangePart}".`);
        start = parseToken(bounds[0] ?? '', min, max, names);
        end = parseToken(bounds[1] ?? '', min, max, names);
        if (start > end) throw new Error(`Range start ${start} is greater than range end ${end}.`);
      } else {
        start = parseToken(rangePart, min, max, names);
        end = stepPart !== undefined ? max : start;
      }
    } catch (error) {
      throw new Error(`${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
    for (let value = start; value <= end; value += step) values.add(value);
  }
  return [...values].sort((a, b) => a - b);
}

/** Parse a standard five-field cron expression: minute hour day-of-month month day-of-week. */
export function parseCron(expression: string): ParsedCron {
  const trimmed = expression.trim();
  if (trimmed === '') {
    throw new Error('Cron expression is empty. Use five fields, for example "*/15 9-17 * * 1-5".');
  }
  const fields = trimmed.split(/\s+/);
  if (fields.length !== 5) {
    throw new Error(`Cron expression must have 5 fields (minute hour day-of-month month day-of-week), but it has ${fields.length}.`);
  }
  const [minuteRaw, hourRaw, domRaw, monthRaw, dowRaw] = fields as [string, string, string, string, string];
  const parseOne = (raw: string, index: number, min: number, max: number, names?: Record<string, number>, isDow = false): CronField => {
    let values: number[];
    try {
      values = parseField(raw, min, max, names);
    } catch (error) {
      throw new Error(`${FIELDS[index]} field "${raw}": ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
    if (isDow) values = [...new Set(values.map((value) => (value === 7 ? 0 : value)))].sort((a, b) => a - b);
    return { raw, values, wildcard: raw.startsWith('*') };
  };
  return {
    minute: parseOne(minuteRaw, 0, 0, 59),
    hour: parseOne(hourRaw, 1, 0, 23),
    dayOfMonth: parseOne(domRaw, 2, 1, 31),
    month: parseOne(monthRaw, 3, 1, 12, MONTH_NAMES),
    dayOfWeek: parseOne(dowRaw, 4, 0, 7, DAY_NAMES, true),
  };
}

const FIVE_YEARS_MS = 5 * 366 * 24 * 60 * 60 * 1000;

/**
 * Next matching times in local time, starting at the minute after `from`.
 * Day-of-month and day-of-week are combined with OR when both are restricted
 * (neither starts with "*"), which is the standard Vixie cron behaviour.
 */
export function nextCronRuns(expression: string, from: Date = new Date(), count = 5): Date[] {
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error('Count must be a whole number from 1 to 100.');
  }
  const cron = parseCron(expression);
  const domRestricted = !cron.dayOfMonth.wildcard;
  const dowRestricted = !cron.dayOfWeek.wildcard;
  const results: Date[] = [];
  const limit = from.getTime() + FIVE_YEARS_MS;
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  while (cursor.getTime() <= limit && results.length < count) {
    if (!cron.month.values.includes(cursor.getMonth() + 1)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }
    const domMatch = cron.dayOfMonth.values.includes(cursor.getDate());
    const dowMatch = cron.dayOfWeek.values.includes(cursor.getDay());
    const dayMatch = domRestricted && dowRestricted ? domMatch || dowMatch : domMatch && dowMatch;
    if (!dayMatch) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }
    if (!cron.hour.values.includes(cursor.getHours())) {
      cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
      continue;
    }
    if (!cron.minute.values.includes(cursor.getMinutes())) {
      cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
      continue;
    }
    results.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
  }
  if (results.length === 0) {
    throw new Error('No matching run was found within the next 5 years. Check the cron expression.');
  }
  return results;
}

/** Format a local date as YYYY-MM-DD HH:mm. */
export function formatCronTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatField(field: CronField, everyLabel: string): string {
  if (field.raw === '*') return `* (every ${everyLabel})`;
  return `${field.raw} (${field.values.join(', ')})`;
}

/** Explain a cron expression and list the next runs in local time. */
export function explainCron(expression: string, from: Date = new Date(), count = 5): string {
  const cron = parseCron(expression);
  const runs = nextCronRuns(expression, from, count);
  const lines = [
    `Expression: ${expression.trim()}`,
    `Minute: ${formatField(cron.minute, 'minute')}`,
    `Hour: ${formatField(cron.hour, 'hour')}`,
    `Day of month: ${formatField(cron.dayOfMonth, 'day of the month')}`,
    `Month: ${formatField(cron.month, 'month')}`,
    `Day of week: ${formatField(cron.dayOfWeek, 'day of the week (0 = Sunday)')}`,
    '',
    'Next runs (local time):',
    ...runs.map((run) => `  ${formatCronTime(run)}`),
  ];
  return lines.join('\n');
}
