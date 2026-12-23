import { describe, expect, it } from 'vitest';
import { escapeJsonString, unescapeJsonString } from '../../src/tools/jsonstring';

describe('JSON string escape / unescape', () => {
  it('escapes text with quotes, slashes and control characters', () => {
    expect(escapeJsonString('hello')).toBe('"hello"');
    expect(escapeJsonString('He said "hi"\nline 2\t\\end')).toBe('"He said \\"hi\\"\\nline 2\\t\\\\end"');
    expect(escapeJsonString('café 🚀')).toBe('"café 🚀"');
    expect(escapeJsonString('')).toBe('""');
  });

  it('unescapes quoted literals and raw escape sequences', () => {
    expect(unescapeJsonString('"He said \\"hi\\"\\nline 2"')).toBe('He said "hi"\nline 2');
    expect(unescapeJsonString('hello\\nworld')).toBe('hello\nworld');
    expect(unescapeJsonString('"caf\\u00e9"')).toBe('café');
    expect(unescapeJsonString('""')).toBe('');
    expect(unescapeJsonString('   ')).toBe('');
  });

  it('round-trips text and rejects invalid literals', () => {
    const original = 'Quote " slash \\ tab\t newline\n unicode 世界';
    expect(unescapeJsonString(escapeJsonString(original))).toBe(original);
    expect(() => unescapeJsonString('hello "x"')).toThrow(/Invalid JSON string literal/);
    expect(() => unescapeJsonString('"unclosed')).toThrow(/Invalid JSON string literal/);
    expect(() => unescapeJsonString('bad\\qescape')).toThrow(/Invalid JSON string literal/);
  });
});
