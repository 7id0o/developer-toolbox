import { describe, expect, it } from 'vitest';
import { convertRoman } from '../../src/tools/roman';

describe('Roman numeral converter', () => {
  it('converts numbers to Roman numerals', () => {
    expect(convertRoman('1')).toBe('I');
    expect(convertRoman('4')).toBe('IV');
    expect(convertRoman('9')).toBe('IX');
    expect(convertRoman('40')).toBe('XL');
    expect(convertRoman('90')).toBe('XC');
    expect(convertRoman('400')).toBe('CD');
    expect(convertRoman('900')).toBe('CM');
    expect(convertRoman('1994')).toBe('MCMXCIV');
    expect(convertRoman('2024')).toBe('MMXXIV');
    expect(convertRoman('3999')).toBe('MMMCMXCIX');
  });

  it('converts Roman numerals to numbers, including lowercase', () => {
    expect(convertRoman('I')).toBe('1');
    expect(convertRoman('iv')).toBe('4');
    expect(convertRoman('MCMXCIV')).toBe('1994');
    expect(convertRoman('mmmcmxcix')).toBe('3999');
  });

  it('rejects out-of-range numbers and invalid numerals', () => {
    expect(() => convertRoman('')).toThrow(/Enter a number/);
    expect(() => convertRoman('0')).toThrow(/1 to 3999/);
    expect(() => convertRoman('4000')).toThrow(/1 to 3999/);
    expect(() => convertRoman('-5')).toThrow(/1 to 3999/);
    expect(() => convertRoman('ABC')).toThrow(/Roman numeral/);
    expect(() => convertRoman('IIII')).toThrow(/Invalid Roman numeral/);
    expect(() => convertRoman('IC')).toThrow(/Invalid Roman numeral/);
    expect(() => convertRoman('VX')).toThrow(/Invalid Roman numeral/);
  });
});
