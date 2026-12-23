import { describe, expect, it } from 'vitest';
import {
  generatePassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSWORD_CHARSETS,
  randomInt,
  type PasswordOptions,
} from '../../src/tools/password';

const ALL: PasswordOptions = { length: 20, lowercase: true, uppercase: true, numbers: true, symbols: true };

describe('generatePassword', () => {
  it('generates a password of the requested length', () => {
    expect(generatePassword({ ...ALL, length: 16 })).toHaveLength(16);
    expect(generatePassword({ ...ALL, length: MIN_PASSWORD_LENGTH })).toHaveLength(4);
    expect(generatePassword({ ...ALL, length: MAX_PASSWORD_LENGTH })).toHaveLength(128);
  });

  it('includes at least one character from every selected category', () => {
    for (let i = 0; i < 25; i += 1) {
      const password = generatePassword(ALL);
      expect(/[a-z]/.test(password)).toBe(true);
      expect(/[A-Z]/.test(password)).toBe(true);
      expect(/[0-9]/.test(password)).toBe(true);
      expect(/[^A-Za-z0-9]/.test(password)).toBe(true);
    }
  });

  it('excludes categories that are turned off', () => {
    const password = generatePassword({ length: 40, lowercase: true, uppercase: false, numbers: false, symbols: false });
    expect(password).toMatch(/^[a-z]{40}$/);

    const digits = generatePassword({ length: 12, lowercase: false, uppercase: false, numbers: true, symbols: false });
    expect(digits).toMatch(/^[0-9]{12}$/);

    const symbols = generatePassword({ length: 12, lowercase: false, uppercase: false, numbers: false, symbols: true });
    expect(symbols).toHaveLength(12);
    expect([...symbols].every((char) => PASSWORD_CHARSETS.symbols.includes(char))).toBe(true);
  });

  it('uses only characters from the selected sets', () => {
    const allowed = PASSWORD_CHARSETS.lowercase + PASSWORD_CHARSETS.numbers;
    const password = generatePassword({ length: 50, lowercase: true, uppercase: false, numbers: true, symbols: false });
    for (const char of password) expect(allowed).toContain(char);
  });

  it('produces different values across calls', () => {
    const values = new Set(Array.from({ length: 20 }, () => generatePassword(ALL)));
    expect(values.size).toBe(20);
  });

  it('rejects an empty category selection', () => {
    expect(() =>
      generatePassword({ length: 16, lowercase: false, uppercase: false, numbers: false, symbols: false }),
    ).toThrow(/at least one character category/);
  });

  it('rejects invalid lengths', () => {
    expect(() => generatePassword({ ...ALL, length: 3 })).toThrow(/Length must be/);
    expect(() => generatePassword({ ...ALL, length: 129 })).toThrow(/Length must be/);
    expect(() => generatePassword({ ...ALL, length: 12.5 })).toThrow(/Length must be/);
  });
});

describe('randomInt', () => {
  it('stays within the range and returns 0 for max 1', () => {
    expect(randomInt(1)).toBe(0);
    for (let i = 0; i < 200; i += 1) {
      const value = randomInt(10);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(10);
    }
  });

  it('rejects out-of-range arguments', () => {
    expect(() => randomInt(0)).toThrow();
    expect(() => randomInt(-5)).toThrow();
    expect(() => randomInt(257)).toThrow();
    expect(() => randomInt(2.5)).toThrow();
  });
});
