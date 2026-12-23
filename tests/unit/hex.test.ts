import { describe, expect, it } from 'vitest';
import { decodeHex, encodeHex } from '../../src/tools/hex';

describe('hex encoding', () => {
  it('encodes ASCII and Unicode as UTF-8 hex', () => {
    expect(encodeHex('hello')).toBe('68656c6c6f');
    expect(encodeHex('é')).toBe('c3a9');
    expect(encodeHex('👋')).toBe('f09f918b');
    expect(encodeHex('')).toBe('');
  });

  it('round-trips Unicode text', () => {
    const text = 'Hello, 世界 👋';
    expect(decodeHex(encodeHex(text))).toBe(text);
  });
});

describe('hex decoding', () => {
  it('accepts uppercase, spaces and a 0x prefix', () => {
    expect(decodeHex('68 65 6C 6C 6F')).toBe('hello');
    expect(decodeHex('0x68656c6c6f')).toBe('hello');
    expect(decodeHex('')).toBe('');
  });

  it('rejects invalid characters, odd length and non-UTF-8 bytes', () => {
    expect(() => decodeHex('zz')).toThrow(/Invalid hexadecimal/);
    expect(() => decodeHex('abc')).toThrow(/even number/);
    expect(() => decodeHex('ff')).toThrow(/not valid UTF-8/);
  });
});
