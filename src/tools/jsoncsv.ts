function escapeCsvCell(value: unknown): string {
  let text: string;
  if (value === null || value === undefined) text = '';
  else if (typeof value === 'string') text = value;
  else if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') text = String(value);
  else text = JSON.stringify(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Convert a JSON array of objects to CSV. Columns are the union of all keys, in encounter order. */
export function jsonToCsv(input: string): string {
  if (input.trim() === '') throw new Error('Input is empty. Paste a JSON array of objects first.');
  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch (error) {
    throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
  if (!Array.isArray(data)) throw new Error('JSON must be an array of objects.');
  if (data.length === 0) return '';

  const rows = data.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`Item ${index + 1} is not an object. JSON must be an array of objects.`);
    }
    return item as Record<string, unknown>;
  });

  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (seen.has(key)) continue;
      seen.add(key);
      headers.push(key);
    }
  }

  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(headers.map((header) => escapeCsvCell(row[header])).join(','));
  }
  return lines.join('\n');
}

function parseCsvRows(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let quotedField = false;
  let line = 1;

  const endRow = () => {
    row.push(field);
    rows.push(row);
    row = [];
    field = '';
    quotedField = false;
  };

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i] as string;
    if (inQuotes) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
        if (char === '\n') line += 1;
      }
    } else if (char === '"' && field === '' && !quotedField) {
      inQuotes = true;
      quotedField = true;
    } else if (char === '"') {
      throw new Error(`Unexpected quote in CSV at line ${line}. Put quotes around a field that contains quotes, and double each quote inside it.`);
    } else if (char === ',') {
      row.push(field);
      field = '';
      quotedField = false;
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i += 1;
      endRow();
      line += 1;
    } else {
      field += char;
    }
  }

  if (inQuotes) throw new Error('Unterminated quoted field in CSV.');
  if (field !== '' || quotedField || row.length > 0) endRow();
  return rows.filter((cells) => !(cells.length === 1 && cells[0] === ''));
}

/**
 * Convert CSV to a JSON array of objects. The first row is the header.
 * All values are strings, and every row must have at most as many cells as the header.
 */
export function csvToJson(input: string, indent = 2): string {
  const rows = parseCsvRows(input.replace(/^\uFEFF/, ''));
  if (rows.length === 0) throw new Error('Input is empty. Paste CSV with a header row first.');
  const header = rows[0] as string[];
  if (header.some((name) => name.trim() === '')) {
    throw new Error('The CSV header contains an empty column name.');
  }
  const seen = new Set<string>();
  for (const name of header) {
    if (seen.has(name)) throw new Error(`Duplicate CSV column name: "${name}".`);
    seen.add(name);
  }

  const objects = rows.slice(1).map((cells, index) => {
    if (cells.length > header.length) {
      throw new Error(`CSV row ${index + 2} has ${cells.length} values, but the header has ${header.length} columns.`);
    }
    const record: Record<string, string> = {};
    header.forEach((name, column) => {
      record[name] = cells[column] ?? '';
    });
    return record;
  });
  return JSON.stringify(objects, null, indent);
}
