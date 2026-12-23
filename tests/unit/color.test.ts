import { describe, expect, it } from 'vitest';
import {
  convertColor,
  describeRgb,
  hslToRgb,
  parseHex,
  parseHsl,
  parseRgb,
  rgbToHex,
  rgbToHsl,
} from '../../src/tools/color';

describe('parseHex', () => {
  it('parses 3-digit, 6-digit and bare hex values', () => {
    expect(parseHex('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHex('#1e90ff')).toEqual({ r: 30, g: 144, b: 255 });
    expect(parseHex('0f8')).toEqual({ r: 0, g: 255, b: 136 });
  });

  it('rejects invalid hex values', () => {
    expect(() => parseHex('')).toThrow(/Invalid HEX/);
    expect(() => parseHex('#12')).toThrow(/Invalid HEX/);
    expect(() => parseHex('#12345')).toThrow(/Invalid HEX/);
    expect(() => parseHex('#ggg')).toThrow(/Invalid HEX/);
  });
});

describe('parseRgb', () => {
  it('parses rgb() values', () => {
    expect(parseRgb('rgb(255, 128, 0)')).toEqual({ r: 255, g: 128, b: 0 });
    expect(parseRgb(' RGB( 0 , 0 , 0 ) ')).toEqual({ r: 0, g: 0, b: 0 });
  });

  it('rejects malformed or out-of-range values', () => {
    expect(() => parseRgb('rgb(1, 2)')).toThrow(/Invalid RGB/);
    expect(() => parseRgb('rgb(256, 0, 0)')).toThrow(/between 0 and 255/);
    expect(() => parseRgb('rgb(-1, 0, 0)')).toThrow(/between 0 and 255/);
    expect(() => parseRgb('rgb(a, 0, 0)')).toThrow(/Invalid red/);
  });
});

describe('parseHsl', () => {
  it('parses hsl() values and normalizes hue', () => {
    expect(parseHsl('hsl(210, 100%, 50%)')).toEqual({ h: 210, s: 100, l: 50 });
    expect(parseHsl('hsl(-90, 100%, 50%)')).toEqual({ h: 270, s: 100, l: 50 });
    expect(parseHsl('hsl(400, 0%, 100%)')).toEqual({ h: 40, s: 0, l: 100 });
  });

  it('rejects malformed or out-of-range values', () => {
    expect(() => parseHsl('hsl(210, 100, 50)')).toThrow(/Invalid HSL/);
    expect(() => parseHsl('hsl(210, 101%, 50%)')).toThrow(/saturation/);
    expect(() => parseHsl('hsl(210, 50%, -1%)')).toThrow(/lightness/);
  });
});

describe('rgbToHex', () => {
  it('formats lowercase hex', () => {
    expect(rgbToHex({ r: 255, g: 128, b: 0 })).toBe('#ff8000');
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    expect(rgbToHex({ r: 300, g: -5, b: 15.6 })).toBe('#ff0010');
  });
});

describe('rgbToHsl', () => {
  it('converts primaries, greys and a known color', () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, l: 50 });
    expect(rgbToHsl({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, l: 50 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
    expect(rgbToHsl({ r: 59, g: 130, b: 246 })).toEqual({ h: 217, s: 91, l: 60 });
  });
});

describe('hslToRgb', () => {
  it('converts primaries and greys', () => {
    expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
    expect(hslToRgb({ h: 0, s: 0, l: 50 })).toEqual({ r: 128, g: 128, b: 128 });
  });

  it('covers every hue sector', () => {
    expect(hslToRgb({ h: 30, s: 100, l: 50 })).toEqual({ r: 255, g: 128, b: 0 });
    expect(hslToRgb({ h: 180, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 255 });
    expect(hslToRgb({ h: 300, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 255 });
    expect(hslToRgb({ h: 330, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 128 });
  });
});

describe('convertColor', () => {
  it('converts between formats', () => {
    const result = convertColor('#ff6b35');
    expect(result.hex).toBe('#ff6b35');
    expect(result.rgbString).toBe('rgb(255, 107, 53)');
    expect(result.hslString).toBe('hsl(16, 100%, 60%)');
    expect(convertColor('rgb(59, 130, 246)').hex).toBe('#3b82f6');
    expect(convertColor('hsl(240, 100%, 50%)').hex).toBe('#0000ff');
    expect(convertColor('  fff ').hex).toBe('#ffffff');
  });

  it('round-trips a color through HSL within rounding error', () => {
    const described = describeRgb({ r: 18, g: 52, b: 86 });
    const back = hslToRgb(described.hsl);
    expect(Math.abs(back.r - 18)).toBeLessThanOrEqual(3);
    expect(Math.abs(back.g - 52)).toBeLessThanOrEqual(3);
    expect(Math.abs(back.b - 86)).toBeLessThanOrEqual(3);
  });

  it('rejects empty and unknown input', () => {
    expect(() => convertColor('')).toThrow(/empty/);
    expect(() => convertColor('   ')).toThrow(/empty/);
    expect(() => convertColor('not-a-color')).toThrow(/Invalid HEX/);
  });
});
