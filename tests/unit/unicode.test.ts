import { describe, expect, it } from 'vitest';
import { escapeUnicode, unescapeUnicode } from '../../src/tools/unicode';

describe('escapeUnicode', () => {
  it('keeps printable ASCII and escapes the rest', () => {
    expect(escapeUnicode('Hello')).toBe('Hello');
    expect(escapeUnicode('café')).toBe('caf\\u00E9');
    expect(escapeUnicode('😀')).toBe('\\u{1F600}');
    expect(escapeUnicode('a\nb')).toBe('a\\u000Ab');
  });

  it('doubles backslashes so round-trips are lossless', () => {
    expect(escapeUnicode('\\u0041')).toBe('\\\\u0041');
    expect(escapeUnicode('')).toBe('');
    const text = 'café 😀 \\u0041 世界';
    expect(unescapeUnicode(escapeUnicode(text))).toBe(text);
  });
});

describe('unescapeUnicode', () => {
  it('decodes 4-digit and braced escapes', () => {
    expect(unescapeUnicode('\\u0041\\u0042')).toBe('AB');
    expect(unescapeUnicode('caf\\u00e9')).toBe('café');
    expect(unescapeUnicode('\\u{1F600}')).toBe('😀');
    expect(unescapeUnicode('\\uD83D\\uDE00')).toBe('😀');
    expect(unescapeUnicode('\\\\u0041')).toBe('\\u0041');
  });

  it('leaves plain text unchanged', () => {
    expect(unescapeUnicode('plain text')).toBe('plain text');
    expect(unescapeUnicode('')).toBe('');
  });

  it('rejects malformed escapes', () => {
    expect(() => unescapeUnicode('\\q')).toThrow(/Invalid Unicode escape/);
    expect(() => unescapeUnicode('\\u12')).toThrow(/Invalid Unicode escape/);
    expect(() => unescapeUnicode('\\u{1F600')).toThrow(/missing closing brace/);
    expect(() => unescapeUnicode('\\u{110000}')).toThrow(/Invalid Unicode code point/);
    expect(() => unescapeUnicode('\\u{D800}')).toThrow(/Invalid Unicode code point/);
    expect(() => unescapeUnicode('abc\\')).toThrow(/cannot end the input/);
  });
});
