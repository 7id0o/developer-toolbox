import { describe, expect, it } from 'vitest';
import { formatJson, minifyJson } from '../../src/tools/json';

describe('formatJson', () => {
  it('formats nested JSON with two-space indentation', () => {
    const result = formatJson('{"a":1,"b":[true,null,"x"]}');
    expect(result).toEqual({
      ok: true,
      value: '{\n  "a": 1,\n  "b": [\n    true,\n    null,\n    "x"\n  ]\n}',
    });
  });

  it('supports a custom indent', () => {
    const result = formatJson('{"a":1}', 4);
    expect(result).toEqual({ ok: true, value: '{\n    "a": 1\n}' });
  });

  it('accepts top-level primitives and already formatted JSON', () => {
    expect(formatJson('42')).toEqual({ ok: true, value: '42' });
    expect(formatJson('"héllo 👋"')).toEqual({ ok: true, value: '"héllo 👋"' });
    expect(formatJson('{\n  "a": 1\n}')).toEqual({ ok: true, value: '{\n  "a": 1\n}' });
  });

  it('keeps unicode content intact', () => {
    const result = formatJson('{"greeting":"こんにちは 🌍"}');
    expect(result.ok && result.value).toContain('こんにちは 🌍');
  });

  it('rejects empty and whitespace-only input', () => {
    expect(formatJson('')).toEqual({ ok: false, error: 'Input is empty. Paste some JSON first.' });
    expect(formatJson('   \n\t')).toEqual({ ok: false, error: 'Input is empty. Paste some JSON first.' });
  });

  it('reports a line and column for syntax errors', () => {
    const result = formatJson('{\n  "a": 1,\n  oops\n}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/^Invalid JSON at line 3, column 3:/);
    }
  });

  it('reports trailing content as an error', () => {
    const result = formatJson('{"a":1} extra');
    expect(result.ok).toBe(false);
  });

  it('rejects input over the size limit', () => {
    const result = formatJson('[' + '1,'.repeat(2_600_000) + '1]');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('too large');
  });
});

describe('minifyJson', () => {
  it('removes all insignificant whitespace', () => {
    const result = minifyJson('{\n  "a": 1,\n  "b": [ 1, 2 ]\n}');
    expect(result).toEqual({ ok: true, value: '{"a":1,"b":[1,2]}' });
  });

  it('reports errors on invalid or empty input', () => {
    expect(minifyJson('').ok).toBe(false);
    expect(minifyJson('{bad}').ok).toBe(false);
  });
});
