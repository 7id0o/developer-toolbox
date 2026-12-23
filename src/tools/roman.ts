/** Convert between numbers and Roman numerals from 1 to 3999. */

const ROMAN_VALUES: Array<[number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

const ROMAN_DIGITS: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

function toRoman(value: number): string {
  let remaining = value;
  let output = '';
  for (const [amount, numeral] of ROMAN_VALUES) {
    while (remaining >= amount) {
      output += numeral;
      remaining -= amount;
    }
  }
  return output;
}

function fromRoman(input: string): number {
  let total = 0;
  for (let index = 0; index < input.length; index += 1) {
    const current = ROMAN_DIGITS[input[index] ?? ''] ?? 0;
    const next = ROMAN_DIGITS[input[index + 1] ?? ''] ?? 0;
    total += current < next ? -current : current;
  }
  if (toRoman(total) !== input) {
    throw new Error(`Invalid Roman numeral "${input}". Use standard forms such as IV, IX, XL or MCMXCIV.`);
  }
  return total;
}

/** Convert a number (1-3999) to a Roman numeral, or a Roman numeral back to a number. */
export function convertRoman(input: string): string {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Enter a number from 1 to 3999 or a Roman numeral, for example: 1994 or MCMXCIV.');
  if (/^-?\d+$/.test(trimmed)) {
    const value = Number(trimmed);
    if (!Number.isSafeInteger(value) || value < 1 || value > 3999) {
      throw new Error('Roman numerals must be from 1 to 3999.');
    }
    return toRoman(value);
  }
  const upper = trimmed.toUpperCase();
  if (!/^[IVXLCDM]+$/.test(upper)) {
    throw new Error('Enter a number from 1 to 3999 or a Roman numeral using I, V, X, L, C, D and M.');
  }
  return String(fromRoman(upper));
}
