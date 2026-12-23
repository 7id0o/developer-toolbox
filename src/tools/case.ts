/** Split text into words on separators and camelCase boundaries. */
export function splitWords(input: string): string[] {
  const normalized = input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
  return normalized === '' ? [] : normalized.split(/\s+/);
}

function capitalize(word: string): string {
  const chars = Array.from(word.toLowerCase());
  const first = chars[0];
  if (first === undefined) return '';
  return first.toUpperCase() + chars.slice(1).join('');
}

export function toCamelCase(input: string): string {
  const words = splitWords(input);
  return words.map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word))).join('');
}

export function toPascalCase(input: string): string {
  return splitWords(input).map(capitalize).join('');
}

export function toSnakeCase(input: string): string {
  return splitWords(input).map((word) => word.toLowerCase()).join('_');
}

export function toKebabCase(input: string): string {
  return splitWords(input).map((word) => word.toLowerCase()).join('-');
}

export function toConstantCase(input: string): string {
  return splitWords(input).map((word) => word.toUpperCase()).join('_');
}

export function toTitleCase(input: string): string {
  return splitWords(input).map(capitalize).join(' ');
}

export function toSentenceCase(input: string): string {
  const words = splitWords(input).map((word) => word.toLowerCase());
  const joined = words.join(' ');
  const chars = Array.from(joined);
  const first = chars[0];
  if (first === undefined) return '';
  return first.toUpperCase() + chars.slice(1).join('');
}
