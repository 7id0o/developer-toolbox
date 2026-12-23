/** Calendar details and ISO week number for a date. */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function parseDate(input: string): Date {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Enter a date, for example: 2024-01-31.');
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error('This looks like a Unix timestamp. Use "dtb timestamp" for timestamps.');
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const date = new Date(`${trimmed}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== trimmed) {
      throw new Error(`Invalid date "${trimmed}". Use a real date in YYYY-MM-DD form.`);
    }
    return date;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date "${trimmed}". Try YYYY-MM-DD or an ISO 8601 value such as 2024-01-31T12:00:00Z.`);
  }
  return date;
}

function isoWeek(date: Date): { week: number; year: number } {
  const thursday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = thursday.getUTCDay() || 7;
  thursday.setUTCDate(thursday.getUTCDate() + 4 - weekday);
  const year = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return { week, year };
}

/** Describe a date with UTC calendar details and its ISO week number. */
export function dateInfo(input: string): string {
  const date = parseDate(input);
  const year = date.getUTCFullYear();
  const monthIndex = date.getUTCMonth();
  const day = date.getUTCDate();
  const leap = isLeapYear(year);
  const dayOfYear = Math.floor((Date.UTC(year, monthIndex, day) - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
  const daysInYear = leap ? 366 : 365;
  const week = isoWeek(date);
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const month = MONTHS[monthIndex] ?? '';
  return [
    `Date (UTC): ${year}-${pad2(monthIndex + 1)}-${pad2(day)}`,
    `ISO 8601 (UTC): ${date.toISOString()}`,
    `Weekday: ${WEEKDAYS[date.getUTCDay()] ?? ''}`,
    `ISO week: ${week.year}-W${pad2(week.week)}`,
    `Day of year: ${dayOfYear} of ${daysInYear}`,
    `Days left in year: ${daysInYear - dayOfYear}`,
    `Quarter: Q${Math.floor(monthIndex / 3) + 1}`,
    `Days in month: ${daysInMonth} (${month})`,
    `Leap year: ${leap ? 'yes' : 'no'}`,
    `Unix seconds: ${Math.floor(date.getTime() / 1000)}`,
  ].join('\n');
}
