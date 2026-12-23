import { describe, expect, it } from 'vitest';
import { generateRandomString, generateRandomStrings, MAX_RANDOM_LENGTH, RANDOM_CHARSETS } from '../../src/tools/random';

const ALL = { lowercase: true, uppercase: true, numbers: true, symbols: true };

describe('generateRandomString', () => {
  it('creates a string of the requested length with at least one character from every category', () => {
    for (let i = 0; i < 20; i += 1) {
      const value = generateRandomString({ length: 24, ...ALL });
      expect(value).toHaveLength(24);
      for (const charset of Object.values(RANDOM_CHARSETS)) {
        expect([...value].some((char) => charset.includes(char))).toBe(true);
      }
      expect([...value].every((char) => Object.values(RANDOM_CHARSETS).some((charset) => charset.includes(char)))).toBe(true);
    }
  });

  it('supports a single category, the minimum length and the maximum length', () => {
    expect(generateRandomString({ length: 1, lowercase: true, uppercase: false, numbers: false, symbols: false })).toMatch(/^[a-z]$/);
    expect(generateRandomString({ length: 32, lowercase: false, uppercase: false, numbers: true, symbols: false })).toMatch(/^[0-9]{32}$/);
    expect(generateRandomString({ length: MAX_RANDOM_LENGTH, ...ALL })).toHaveLength(MAX_RANDOM_LENGTH);
  });

  it('returns different values on repeated calls', () => {
    const a = generateRandomString({ length: 32, ...ALL });
    const b = generateRandomString({ length: 32, ...ALL });
    expect(a).not.toBe(b);
  });

  it('rejects invalid options', () => {
    expect(() => generateRandomString({ length: 0, ...ALL })).toThrow(/Length must be/);
    expect(() => generateRandomString({ length: 10.5, ...ALL })).toThrow(/Length must be/);
    expect(() => generateRandomString({ length: 257, ...ALL })).toThrow(/Length must be/);
    expect(() => generateRandomString({ length: 10, lowercase: false, uppercase: false, numbers: false, symbols: false })).toThrow(/at least one/);
  });
});

describe('generateRandomStrings', () => {
  it('creates the requested count of unique strings', () => {
    const values = generateRandomStrings(10, { length: 16, ...ALL });
    expect(values).toHaveLength(10);
    expect(new Set(values).size).toBe(10);
  });

  it('rejects invalid counts', () => {
    expect(() => generateRandomStrings(0, { length: 16, ...ALL })).toThrow(/Count must be/);
    expect(() => generateRandomStrings(101, { length: 16, ...ALL })).toThrow(/Count must be/);
  });
});
