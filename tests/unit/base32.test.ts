import { describe, expect, it } from 'vitest';
import { decodeBase32, encodeBase32 } from '../../src/tools/base32';

describe('Base32 codec', () => {
  it('matches RFC 4648 test vectors', () => {
    expect(encodeBase32('')).toBe('');
    expect(encodeBase32('f')).toBe('MY======');
    expect(encodeBase32('fo')).toBe('MZXQ====');
    expect(encodeBase32('foo')).toBe('MZXW6===');
    expect(encodeBase32('foob')).toBe('MZXW6YQ=');
    expect(encodeBase32('fooba')).toBe('MZXW6YTB');
    expect(encodeBase32('foobar')).toBe('MZXW6YTBOI======');
    expect(decodeBase32('MZXW6YTBOI======')).toBe('foobar');
  });

  it('handles Unicode, lowercase, spaces and missing padding', () => {
    const text = 'Hello, 世界 👋';
    const encoded = encodeBase32(text);
    expect(encoded).toMatch(/^[A-Z2-7]+=*$/);
    expect(decodeBase32(encoded)).toBe(text);
    expect(decodeBase32('mzxw6ytboi')).toBe('foobar');
    expect(decodeBase32('  MZXW 6YTB OI======  ')).toBe('foobar');
    expect(decodeBase32('MZXW6YQ')).toBe('foob');
    expect(decodeBase32('')).toBe('');
  });

  it('rejects invalid input clearly', () => {
    expect(() => decodeBase32('MZXW1===')).toThrow(/Invalid Base32 input/);
    expect(() => decodeBase32('M')).toThrow(/Invalid Base32 length/);
    expect(() => decodeBase32('MZXQ')).not.toThrow();
    expect(() => decodeBase32('MZ======')).toThrow(/padding bits/);
    expect(() => decodeBase32('MZXW6==')).toThrow(/padding/);
    expect(() => decodeBase32('74======')).toThrow(/UTF-8/);
  });
});
