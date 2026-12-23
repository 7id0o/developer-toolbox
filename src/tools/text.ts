export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
}

export function textStats(input: string): TextStats {
  const trimmed = input.trim();
  return {
    characters: Array.from(input).length,
    charactersNoSpaces: Array.from(input.replace(/\s/g, '')).length,
    words: trimmed === '' ? 0 : trimmed.split(/\s+/).length,
    lines: input === '' ? 0 : input.split(/\r\n|\r|\n/).length,
  };
}

export function toUpperCaseText(input: string): string {
  return input.toUpperCase();
}

export function toLowerCaseText(input: string): string {
  return input.toLowerCase();
}

export function splitLines(input: string): string[] {
  if (input === '') return [];
  return input.split(/\r\n|\r|\n/);
}

/** Remove duplicate lines, keeping the first occurrence and original order. */
export function removeDuplicateLines(input: string): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of splitLines(input)) {
    const key = line.normalize('NFC');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(line);
  }
  return out.join('\n');
}

/** Sort lines alphabetically, case-insensitive, with case as a tie-breaker. */
export function sortLines(input: string, direction: 'asc' | 'desc' = 'asc'): string {
  const lines = splitLines(input);
  const sign = direction === 'asc' ? 1 : -1;
  return [...lines]
    .sort((a, b) => {
      const la = a.toLowerCase();
      const lb = b.toLowerCase();
      if (la !== lb) return la < lb ? -sign : sign;
      if (a !== b) return a < b ? -1 : 1;
      return 0;
    })
    .join('\n');
}

/** Trim each line and remove leading/trailing blank lines. */
export function trimWhitespace(input: string): string {
  return splitLines(input)
    .map((line) => line.trim())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

