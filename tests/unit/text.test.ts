import { describe, expect, it } from 'vitest';
import {
  removeDuplicateLines,
  sortLines,
  textStats,
  toLowerCaseText,
  toUpperCaseText,
  trimWhitespace,
} from '../../src/tools/text';

describe('textStats', () => {
  it('counts characters, words and lines', () => {
    expect(textStats('hello world')).toEqual({ characters: 11, charactersNoSpaces: 10, words: 2, lines: 1 });
    expect(textStats('one\n two\n\nthree')).toEqual({ characters: 15, charactersNoSpaces: 11, words: 3, lines: 4 });
    expect(textStats('a\r\nb')).toEqual({ characters: 4, charactersNoSpaces: 2, words: 2, lines: 2 });
  });

  it('handles empty and whitespace-only input', () => {
    expect(textStats('')).toEqual({ characters: 0, charactersNoSpaces: 0, words: 0, lines: 0 });
    expect(textStats('   \n  ')).toEqual({ characters: 6, charactersNoSpaces: 0, words: 0, lines: 2 });
  });

  it('counts Unicode code points and emoji', () => {
    const stats = textStats('héllo 👋');
    expect(stats.characters).toBe(7);
    expect(stats.words).toBe(2);
  });
});

describe('case conversion', () => {
  it('converts ASCII and Unicode letters', () => {
    expect(toUpperCaseText('Hello, world! äöü ß')).toBe('HELLO, WORLD! ÄÖÜ SS');
    expect(toLowerCaseText('Hello, WORLD! ÄÖÜ')).toBe('hello, world! äöü');
  });

  it('leaves empty input unchanged', () => {
    expect(toUpperCaseText('')).toBe('');
    expect(toLowerCaseText('')).toBe('');
  });
});

describe('removeDuplicateLines', () => {
  it('keeps the first occurrence and the original order', () => {
    expect(removeDuplicateLines('a\nb\na\nc\nb')).toBe('a\nb\nc');
  });

  it('is case-sensitive and preserves blank lines once', () => {
    expect(removeDuplicateLines('A\na\nA')).toBe('A\na');
    expect(removeDuplicateLines('a\n\nb\n\nc')).toBe('a\n\nb\nc');
  });

  it('handles empty input and single lines', () => {
    expect(removeDuplicateLines('')).toBe('');
    expect(removeDuplicateLines('only')).toBe('only');
  });
});

describe('sortLines', () => {
  it('sorts ascending, case-insensitive with case tie-break', () => {
    expect(sortLines('b\nA\nc\na')).toBe('A\na\nb\nc');
    expect(sortLines('banana\nApple\ncherry')).toBe('Apple\nbanana\ncherry');
  });

  it('sorts descending', () => {
    expect(sortLines('b\nA\nc\na', 'desc')).toBe('c\nb\nA\na');
  });

  it('keeps duplicate lines and handles empty input', () => {
    expect(sortLines('b\na\nb')).toBe('a\nb\nb');
    expect(sortLines('')).toBe('');
  });
});

describe('trimWhitespace', () => {
  it('trims each line and drops leading/trailing blank lines', () => {
    expect(trimWhitespace('  a  \n\tb\t\n\n')).toBe('a\nb');
    expect(trimWhitespace('\n\n a \n\n b \n')).toBe('a\n\nb');
  });

  it('handles empty and blank input', () => {
    expect(trimWhitespace('')).toBe('');
    expect(trimWhitespace('   \n\t ')).toBe('');
  });
});
