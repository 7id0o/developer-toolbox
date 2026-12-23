export type BaseName = 'bin' | 'oct' | 'dec' | 'hex';

export interface BaseConversion {
  value: bigint;
  negative: boolean;
  bin: string;
  oct: string;
  dec: string;
  hex: string;
}

export const BASE_NAMES: BaseName[] = ['bin', 'oct', 'dec', 'hex'];

export const BASE_RADIX: Record<BaseName, number> = { bin: 2, oct: 8, dec: 10, hex: 16 };

export const BASE_PREFIX: Record<BaseName, string> = { bin: '0b', oct: '0o', dec: '', hex: '0x' };

export function isBaseName(value: string): value is BaseName {
  return value === 'bin' || value === 'oct' || value === 'dec' || value === 'hex';
}

/** Detect a base from a 0b/0o/0x prefix. Returns null when there is no prefix. */
export function detectBase(input: string): BaseName | null {
  const trimmed = input.trim().replace(/^[+-]/, '').toLowerCase();
  if (trimmed.startsWith('0b')) return 'bin';
  if (trimmed.startsWith('0o')) return 'oct';
  if (trimmed.startsWith('0x')) return 'hex';
  return null;
}

/** Parse an integer in base 2, 8, 10 or 16. `from` may be 'auto' to use the prefix or decimal. */
export function parseBase(input: string, from: BaseName | 'auto' = 'auto'): { value: bigint; base: BaseName } {
  let trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a number first.');
  const negative = trimmed.startsWith('-');
  if (negative || trimmed.startsWith('+')) trimmed = trimmed.slice(1).trim();
  let base: BaseName;
  if (from === 'auto') {
    base = detectBase(trimmed) ?? 'dec';
  } else {
    base = from;
  }
  const prefix = BASE_PREFIX[base];
  if (prefix !== '' && trimmed.toLowerCase().startsWith(prefix)) trimmed = trimmed.slice(2);
  trimmed = trimmed.replace(/_/g, '');
  if (trimmed === '') throw new Error('Input is empty. Enter a number first.');
  const validDigits: Record<BaseName, RegExp> = {
    bin: /^[01]+$/,
    oct: /^[0-7]+$/,
    dec: /^\d+$/,
    hex: /^[0-9a-fA-F]+$/,
  };
  const digitNames: Record<BaseName, string> = {
    bin: 'binary digits (0-1)',
    oct: 'octal digits (0-7)',
    dec: 'decimal digits (0-9)',
    hex: 'hexadecimal digits (0-9, a-f)',
  };
  if (!validDigits[base].test(trimmed)) {
    throw new Error(`Invalid ${base} number "${input.trim()}". Use ${digitNames[base]} only.`);
  }
  let value = 0n;
  const radix = BigInt(BASE_RADIX[base]);
  for (const char of trimmed.toLowerCase()) {
    value = value * radix + BigInt(parseInt(char, 16));
  }
  if (negative) value = -value;
  return { value, base };
}

/** Format a bigint in the given base, optionally with a 0b/0o/0x prefix. */
export function formatBase(value: bigint, base: BaseName, prefix = false): string {
  const sign = value < 0n ? '-' : '';
  const digits = (value < 0n ? -value : value).toString(BASE_RADIX[base]);
  return `${sign}${prefix ? BASE_PREFIX[base] : ''}${digits}`;
}

/** Convert an integer between bases and return all four representations. */
export function convertBase(input: string, from: BaseName | 'auto' = 'auto'): BaseConversion {
  const { value } = parseBase(input, from);
  return {
    value,
    negative: value < 0n,
    bin: formatBase(value, 'bin', true),
    oct: formatBase(value, 'oct', true),
    dec: formatBase(value, 'dec'),
    hex: formatBase(value, 'hex', true),
  };
}
