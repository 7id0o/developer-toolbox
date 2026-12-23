import { randomInt } from './password';

export interface RandomStringOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export const RANDOM_CHARSETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const;

export const MIN_RANDOM_LENGTH = 1;
export const MAX_RANDOM_LENGTH = 256;
export const MAX_RANDOM_COUNT = 100;

type RandomCategory = keyof typeof RANDOM_CHARSETS;

function pick(charset: string): string {
  return charset.charAt(randomInt(charset.length));
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const a = items[i] as T;
    items[i] = items[j] as T;
    items[j] = a;
  }
  return items;
}

/** Generate a random string with at least one character from every selected category. */
export function generateRandomString(options: RandomStringOptions): string {
  const { length } = options;
  if (!Number.isInteger(length) || length < MIN_RANDOM_LENGTH || length > MAX_RANDOM_LENGTH) {
    throw new Error(`Length must be a whole number from ${MIN_RANDOM_LENGTH} to ${MAX_RANDOM_LENGTH}.`);
  }
  const selected = (Object.keys(RANDOM_CHARSETS) as RandomCategory[]).filter((key) => options[key]);
  if (selected.length === 0) throw new Error('Select at least one character category.');
  const pools = selected.map((key) => RANDOM_CHARSETS[key]);
  const all = pools.join('');
  const chars = pools.map((pool) => pick(pool));
  while (chars.length < length) chars.push(pick(all));
  return shuffle(chars).join('');
}

/** Generate 1..100 random strings with the same options. */
export function generateRandomStrings(count: number, options: RandomStringOptions): string[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_RANDOM_COUNT) {
    throw new Error(`Count must be a whole number from 1 to ${MAX_RANDOM_COUNT}.`);
  }
  return Array.from({ length: count }, () => generateRandomString(options));
}
