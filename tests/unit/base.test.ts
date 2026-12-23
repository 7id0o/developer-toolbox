import { describe, expect, it } from 'vitest';
import { convertBase, detectBase, formatBase, parseBase } from '../../src/tools/base';

describe('parseBase', () => {
  it('detects binary, octal and hex prefixes and defaults to decimal', () => {
    expect(detectBase('0xff')).toBe('hex');
    expect(detectBase('-0b1010')).toBe('bin');
    expect(detectBase('0o77')).toBe('oct');
    expect(detectBase('123')).toBeNull();
    expect(parseBase('0xff').value).toBe(255n);
    expect(parseBase('0b1010').value).toBe(10n);
    expect(parseBase('0o77').value).toBe(63n);
    expect(parseBase('123').value).toBe(123n);
    expect(parseBase('123').base).toBe('dec');
  });

  it('uses an explicit base and accepts uppercase, signs, underscores and prefixes', () => {
    expect(parseBase('FF', 'hex')).toEqual({ value: 255n, base: 'hex' });
    expect(parseBase('0x1_000', 'hex').value).toBe(4096n);
    expect(parseBase('-1010', 'bin').value).toBe(-10n);
    expect(parseBase('+17', 'oct').value).toBe(15n);
    expect(parseBase('007', 'dec').value).toBe(7n);
  });

  it('handles values larger than Number.MAX_SAFE_INTEGER', () => {
    expect(parseBase('ffffffffffffffff', 'hex').value).toBe(18446744073709551615n);
  });

  it('rejects empty and invalid input for the chosen base', () => {
    expect(() => parseBase('')).toThrow(/Input is empty/);
    expect(() => parseBase('-')).toThrow(/Input is empty/);
    expect(() => parseBase('102', 'bin')).toThrow(/Invalid bin number/);
    expect(() => parseBase('8', 'oct')).toThrow(/Invalid oct number/);
    expect(() => parseBase('12a', 'dec')).toThrow(/Invalid dec number/);
    expect(() => parseBase('xyz', 'hex')).toThrow(/Invalid hex number/);
  });
});

describe('formatBase and convertBase', () => {
  it('formats values with optional prefixes and keeps the sign in front', () => {
    expect(formatBase(255n, 'hex')).toBe('ff');
    expect(formatBase(255n, 'hex', true)).toBe('0xff');
    expect(formatBase(10n, 'bin', true)).toBe('0b1010');
    expect(formatBase(-255n, 'hex', true)).toBe('-0xff');
    expect(formatBase(0n, 'oct', true)).toBe('0o0');
  });

  it('returns all four representations', () => {
    expect(convertBase('255')).toEqual({
      value: 255n,
      negative: false,
      bin: '0b11111111',
      oct: '0o377',
      dec: '255',
      hex: '0xff',
    });
    expect(convertBase('0b1010').hex).toBe('0xa');
    expect(convertBase('-ff', 'hex').dec).toBe('-255');
  });
});
