import { convertColor, type ColorValue, type Rgb } from './color';

export interface ContrastResult {
  ratio: number;
  normalAA: boolean;
  largeAA: boolean;
  normalAAA: boolean;
  largeAAA: boolean;
}

export interface ContrastCheck extends ContrastResult {
  foreground: ColorValue;
  background: ColorValue;
}

function linearChannel(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance of an sRGB color, from 0 (black) to 1 (white). */
export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

/** WCAG contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(foreground: Rgb, background: Rgb): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Check two color strings (HEX, RGB or HSL) against WCAG 2.x contrast thresholds. */
export function checkContrast(foregroundInput: string, backgroundInput: string): ContrastCheck {
  const foreground = convertColor(foregroundInput);
  const background = convertColor(backgroundInput);
  const raw = contrastRatio(foreground.rgb, background.rgb);
  return {
    foreground,
    background,
    ratio: Math.round(raw * 100) / 100,
    normalAA: raw >= 4.5,
    largeAA: raw >= 3,
    normalAAA: raw >= 7,
    largeAAA: raw >= 4.5,
  };
}

const HEADING = 'WCAG contrast check';

export function formatContrast(result: ContrastCheck): string {
  const pass = (value: boolean) => (value ? 'pass' : 'fail');
  return [
    HEADING,
    `Foreground: ${result.foreground.hex} (${result.foreground.rgbString})`,
    `Background: ${result.background.hex} (${result.background.rgbString})`,
    `Contrast ratio: ${result.ratio.toFixed(2)}:1`,
    `AA normal text (4.5:1): ${pass(result.normalAA)}`,
    `AA large text (3:1): ${pass(result.largeAA)}`,
    `AAA normal text (7:1): ${pass(result.normalAAA)}`,
    `AAA large text (4.5:1): ${pass(result.largeAAA)}`,
  ].join('\n');
}
