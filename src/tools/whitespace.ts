import { trimWhitespace } from './text';

/** Collapse runs of spaces and tabs to one space, trim each line and drop outer blank lines. */
export function collapseSpaces(input: string): string {
  return trimWhitespace(input.replace(/[ \t]+/g, ' '));
}

export function trimLines(input: string): string {
  return trimWhitespace(input);
}

/** Remove every line that is empty or contains only whitespace. */
export function removeEmptyLines(input: string): string {
  return input
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .join('\n');
}

/** Remove all whitespace characters, including line breaks. */
export function stripAllWhitespace(input: string): string {
  return input.replace(/\s+/g, '');
}
