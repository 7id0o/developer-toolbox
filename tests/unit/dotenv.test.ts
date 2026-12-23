import { describe, expect, it } from 'vitest';
import { dotenvToJson, dotenvToShell, jsonToDotenv, parseDotenv } from '../../src/tools/dotenv';

describe('parseDotenv', () => {
  it('parses keys, comments, export lines and quotes', () => {
    const env = parseDotenv(
      [
        '# database',
        'APP_NAME=developer-toolbox',
        'export PORT=3000',
        'GREETING="hello world"',
        'MULTILINE="line1\\nline2"',
        "SINGLE='keep \\n literal'",
        'INLINE=value # trailing comment',
        'EMPTY=',
        'HASH="a # b"',
        '',
      ].join('\n'),
    );
    expect(env).toEqual({
      APP_NAME: 'developer-toolbox',
      PORT: '3000',
      GREETING: 'hello world',
      MULTILINE: 'line1\nline2',
      SINGLE: 'keep \\n literal',
      INLINE: 'value',
      EMPTY: '',
      HASH: 'a # b',
    });
  });

  it('keeps the last value for duplicate keys and handles CRLF and a BOM', () => {
    expect(parseDotenv('\uFEFFA=1\r\nA=2\r\n')).toEqual({ A: '2' });
  });

  it('rejects malformed lines, names and quotes', () => {
    expect(() => parseDotenv('NO_EQUALS')).toThrow(/line 1: missing "="/);
    expect(() => parseDotenv('1BAD=value')).toThrow(/Invalid variable name on line 1/);
    expect(() => parseDotenv('GOOD=ok\nBAD-NAME=value')).toThrow(/line 2/);
    expect(() => parseDotenv('A="unterminated')).toThrow(/Unterminated double-quoted/);
    expect(() => parseDotenv("A='unterminated")).toThrow(/Unterminated single-quoted/);
  });
});

describe('.env conversion', () => {
  it('converts .env to JSON', () => {
    expect(JSON.parse(dotenvToJson('A=1\nB=hello world'))).toEqual({ A: '1', B: 'hello world' });
    expect(dotenvToJson('')).toBe('{}');
  });

  it('converts a JSON object to .env and round-trips special values', () => {
    const source = { HOST: 'localhost', MESSAGE: 'hello world', QUOTE: 'say "hi"', MULTI: 'a\nb', EMPTY: '', HASH: 'a#b' };
    const env = jsonToDotenv(JSON.stringify(source));
    expect(env).toContain('HOST=localhost');
    expect(env).toContain('MESSAGE="hello world"');
    expect(parseDotenv(env)).toEqual(source);
  });

  it('rejects invalid JSON input for .env output', () => {
    expect(() => jsonToDotenv('')).toThrow(/Input is empty/);
    expect(() => jsonToDotenv('{bad')).toThrow(/Invalid JSON/);
    expect(() => jsonToDotenv('[]')).toThrow(/must be an object/);
    expect(() => jsonToDotenv('{"BAD-KEY":1}')).toThrow(/Invalid variable name/);
    expect(() => jsonToDotenv('{"A":{"nested":1}}')).toThrow(/must be a string, number, boolean or null/);
  });

  it('converts .env to shell export lines with safe quoting', () => {
    expect(dotenvToShell("A=1\nB=it's ok\nC=hello world")).toBe(
      "export A='1'\nexport B='it'\\''s ok'\nexport C='hello world'",
    );
    expect(dotenvToShell('')).toBe('');
  });
});
