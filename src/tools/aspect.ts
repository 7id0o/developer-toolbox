/** Calculate simplified aspect ratios from a pixel size or a ratio. */

const ASPECT_PATTERN = /^(\d+(?:\.\d+)?)\s*([x×:]|\/)\s*(\d+(?:\.\d+)?)$/i;

function greatestCommonDivisor(a: number, b: number): number {
  let left = a;
  let right = b;
  while (right !== 0) {
    const next = left % right;
    left = right;
    right = next;
  }
  return left;
}

function decimalsOf(raw: string): number {
  const dot = raw.indexOf('.');
  return dot === -1 ? 0 : raw.length - dot - 1;
}

/** Describe the ratio, decimal value and orientation of values such as 1920x1080 or 16:9. */
export function calculateAspect(input: string): string {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Enter a size or ratio, for example: 1920x1080 or 16:9.');
  const match = ASPECT_PATTERN.exec(trimmed);
  if (!match) throw new Error('Invalid size or ratio. Use WxH such as 1920x1080 or a ratio such as 16:9.');
  const rawWidth = match[1] as string;
  const separator = match[2] as string;
  const rawHeight = match[3] as string;
  const width = Number(rawWidth);
  const height = Number(rawHeight);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error('Width and height must be greater than zero.');
  }
  const decimals = Math.max(decimalsOf(rawWidth), decimalsOf(rawHeight));
  if (decimals > 6) throw new Error('Use at most 6 decimal places.');
  const scale = 10 ** decimals;
  const scaledWidth = Math.round(width * scale);
  const scaledHeight = Math.round(height * scale);
  if (!Number.isSafeInteger(scaledWidth) || !Number.isSafeInteger(scaledHeight)) {
    throw new Error('The numbers are too large.');
  }
  const divisor = greatestCommonDivisor(scaledWidth, scaledHeight);
  const ratio = `${scaledWidth / divisor}:${scaledHeight / divisor}`;
  const isSize = separator.toLowerCase() === 'x' || separator === '×';
  const inputText = isSize ? `${rawWidth} × ${rawHeight}` : `${rawWidth}:${rawHeight}`;
  const orientation = width > height ? 'landscape' : width < height ? 'portrait' : 'square';
  return [
    `Input: ${inputText}`,
    `Ratio: ${ratio}`,
    `Decimal: ${(width / height).toFixed(3)}`,
    `Orientation: ${orientation}`,
  ].join('\n');
}
