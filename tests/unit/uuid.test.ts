import { describe, expect, it } from 'vitest';
import { generateUuid, generateUuids, isValidUuid, MAX_UUID_COUNT, uuidFromBytes } from '../../src/tools/uuid';

describe('uuidFromBytes', () => {
  it('sets the version 4 and variant bits', () => {
    const bytes = Uint8Array.from({ length: 16 }, (_, i) => i);
    expect(uuidFromBytes(bytes)).toBe('00010203-0405-4607-8809-0a0b0c0d0e0f');
  });

  it('does not mutate the input', () => {
    const bytes = new Uint8Array(16);
    uuidFromBytes(bytes);
    expect(Array.from(bytes)).toEqual(new Array(16).fill(0));
  });

  it('rejects the wrong number of bytes', () => {
    expect(() => uuidFromBytes(new Uint8Array(15))).toThrow(/16 bytes/);
  });
});

describe('generateUuid', () => {
  it('creates valid UUID v4 values', () => {
    for (let i = 0; i < 20; i += 1) {
      expect(isValidUuid(generateUuid())).toBe(true);
    }
  });

  it('creates unique values', () => {
    const values = new Set(generateUuids(100));
    expect(values.size).toBe(100);
  });
});

describe('isValidUuid', () => {
  it('rejects wrong versions and malformed strings', () => {
    expect(isValidUuid('00010203-0405-1607-8809-0a0b0c0d0e0f')).toBe(false);
    expect(isValidUuid('00010203-0405-4607-0809-0a0b0c0d0e0f')).toBe(false);
    expect(isValidUuid('not-a-uuid')).toBe(false);
    expect(isValidUuid('')).toBe(false);
  });
});

describe('generateUuids', () => {
  it('generates the requested count', () => {
    expect(generateUuids(1)).toHaveLength(1);
    expect(generateUuids(MAX_UUID_COUNT)).toHaveLength(MAX_UUID_COUNT);
  });

  it.each([0, -1, 1.5, MAX_UUID_COUNT + 1, Number.NaN])('rejects count %s', (count) => {
    expect(() => generateUuids(count)).toThrow(/Count must be/);
  });
});
