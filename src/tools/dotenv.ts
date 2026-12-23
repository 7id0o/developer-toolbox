const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const ESCAPES: Record<string, string> = { '"': '"', '\\': '\\', n: '\n', r: '\r', t: '\t' };

/** Parse .env text into key/value pairs. Supports comments, `export`, quotes and escapes. */
export function parseDotenv(input: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = input.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) return;
    const withoutExport = line.replace(/^export\s+/, '');
    const equals = withoutExport.indexOf('=');
    if (equals === -1) throw new Error(`Invalid .env line ${index + 1}: missing "=".`);
    const key = withoutExport.slice(0, equals).trim();
    if (!KEY_PATTERN.test(key)) {
      throw new Error(`Invalid variable name on line ${index + 1}: "${key}". Use letters, digits and underscores, and do not start with a digit.`);
    }
    let value = withoutExport.slice(equals + 1).trim();
    if (value.startsWith('"')) {
      if (value.length < 2 || !value.endsWith('"')) {
        throw new Error(`Unterminated double-quoted value on line ${index + 1}.`);
      }
      value = value.slice(1, -1).replace(/\\(.)/g, (match, char: string) => ESCAPES[char] ?? match);
    } else if (value.startsWith("'")) {
      if (value.length < 2 || !value.endsWith("'")) {
        throw new Error(`Unterminated single-quoted value on line ${index + 1}.`);
      }
      value = value.slice(1, -1);
    } else {
      const comment = value.search(/\s#/);
      if (comment !== -1) value = value.slice(0, comment).trimEnd();
    }
    result[key] = value;
  });
  return result;
}

export function dotenvToJson(input: string, indent = 2): string {
  return JSON.stringify(parseDotenv(input), null, indent);
}

/** Convert a JSON object to .env lines. Values must be strings, numbers, booleans or null. */
export function jsonToDotenv(input: string): string {
  if (input.trim() === '') throw new Error('Input is empty. Paste a JSON object first.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('JSON must be an object with key/value pairs.');
  }
  return Object.entries(parsed as Record<string, unknown>)
    .map(([key, value]) => {
      if (!KEY_PATTERN.test(key)) {
        throw new Error(`Invalid variable name: "${key}". Use letters, digits and underscores, and do not start with a digit.`);
      }
      if (value !== null && typeof value === 'object') {
        throw new Error(`Value for "${key}" must be a string, number, boolean or null.`);
      }
      const text = value === null || value === undefined ? '' : String(value);
      if (text === '' || /[\s#"'\\]/.test(text)) {
        const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
        return `${key}="${escaped}"`;
      }
      return `${key}=${text}`;
    })
    .join('\n');
}

/** Convert .env text to shell `export` lines with single-quoted values. */
export function dotenvToShell(input: string): string {
  return Object.entries(parseDotenv(input))
    .map(([key, value]) => `export ${key}='${value.replace(/'/g, "'\\''")}'`)
    .join('\n');
}
