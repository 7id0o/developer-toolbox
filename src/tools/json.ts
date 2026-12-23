export type JsonResult = { ok: true; value: string } | { ok: false; error: string };

const MAX_JSON_LENGTH = 5_000_000;

function locateError(input: string, position: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(position, input.length));
  const before = input.slice(0, clamped);
  const lines = before.split('\n');
  return { line: lines.length, column: (lines[lines.length - 1] ?? '').length + 1 };
}

function formatParseError(input: string, error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  // V8 and SpiderMonkey report a character position; older engines report line/column.
  const posMatch = /position (\d+)/i.exec(raw);
  if (posMatch?.[1]) {
    const { line, column } = locateError(input, Number(posMatch[1]));
    return `Invalid JSON at line ${line}, column ${column}: ${raw}`;
  }
  if (/line \d+ column \d+/i.test(raw)) {
    return `Invalid JSON: ${raw}`;
  }
  return `Invalid JSON: ${raw}`;
}

function transformJson(input: string, indent: number | undefined): JsonResult {
  if (input.trim() === '') return { ok: false, error: 'Input is empty. Paste some JSON first.' };
  if (input.length > MAX_JSON_LENGTH) {
    return { ok: false, error: 'Input is too large (limit: 5,000,000 characters).' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    return { ok: false, error: formatParseError(input, error) };
  }
  return { ok: true, value: JSON.stringify(parsed, null, indent) };
}

export function formatJson(input: string, indent = 2): JsonResult {
  return transformJson(input, indent);
}

export function minifyJson(input: string): JsonResult {
  return transformJson(input, undefined);
}
