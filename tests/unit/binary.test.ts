import { describe, expect, it } from 'vitest';
import { decodeBinary, encodeBinary } from '../../src/tools/binary';

describe('binary encoding', () => {
  it('encodes UTF-8 bytes as 8-bit groups', () => {
    expect(encodeBinary('hi')).toBe('01101000 01101001');
    expect(encodeBinary('A')).toBe('01000001');
    expect(encodeBinary('')).toBe('');
  });

  it('round-trips Unicode text', () => {
    const text = 'héllo 👋';
    expect(decodeBinary(encodeBinary(text))).toBe(text);
  });
});

describe('binary decoding', () => {
  it('accepts binary with or without spaces and with a 0b prefix', () => {
    expect(decodeBinary('01001000 01101001')).toBe('Hi');
    expect(decodeBinary('0100100001101001')).toBe('Hi');
    expect(decodeBinary('0b01001000')).toBe('H');
    expect(decodeBinary('')).toBe('');
  });

  it('rejects invalid bits, incomplete bytes and invalid UTF-8', () => {
    expect(() => decodeBinary('0102')).toThrow(/only 0 and 1/);
    expect(() => decodeBinary('0100100')).toThrow(/multiple of 8/);
    expect(() => decodeBinary('11111111')).toThrow(/not valid UTF-8/);
  });
});
