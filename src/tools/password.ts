export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export const PASSWORD_CHARSETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const;

export const MIN_PASSWORD_LENGTH = 4;
export const MAX_PASSWORD_LENGTH = 128;

/** Unbiased random integer in [0, max) using the platform CSPRNG. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > 256) {
    throw new Error('randomInt needs an integer between 1 and 256.');
  }
  const limit = 256 - (256 % max);
  const buffer = new Uint8Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    const value = buffer[0] ?? 0;
    if (value < limit) return value % max;
  }
}

function pick(charset: string): string {
  return charset.charAt(randomInt(charset.length));
}

/** Shuffle in place with Fisher-Yates using the CSPRNG. */
function secureShuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const a = items[i] as T;
    items[i] = items[j] as T;
    items[j] = a;
  }
  return items;
}

/** Generate a password with at least one character from every selected category. */
export function generatePassword(options: PasswordOptions): string {
  const { length } = options;
  if (!Number.isInteger(length) || length < MIN_PASSWORD_LENGTH || length > MAX_PASSWORD_LENGTH) {
    throw new Error(`Length must be a whole number from ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH}.`);
  }
  const selected = (Object.keys(PASSWORD_CHARSETS) as Array<keyof typeof PASSWORD_CHARSETS>).filter(
    (key) => options[key],
  );
  if (selected.length === 0) throw new Error('Select at least one character category.');
  if (length < selected.length) throw new Error('Length is too short for the selected categories.');

  const pools = selected.map((key) => PASSWORD_CHARSETS[key]);
  const all = pools.join('');
  const chars: string[] = pools.map((pool) => pick(pool));
  while (chars.length < length) chars.push(pick(all));
  return secureShuffle(chars).join('');
}
