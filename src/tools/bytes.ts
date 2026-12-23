export type ByteUnit = 'B' | 'KB' | 'MB' | 'GB' | 'TB' | 'KiB' | 'MiB' | 'GiB' | 'TiB';

export const BYTE_UNITS: ByteUnit[] = ['B', 'KB', 'MB', 'GB', 'TB', 'KiB', 'MiB', 'GiB', 'TiB'];

const FACTORS: Record<ByteUnit, number> = {
  B: 1,
  KB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
};

const UNIT_LOOKUP: Record<string, ByteUnit> = {
  b: 'B',
  kb: 'KB',
  mb: 'MB',
  gb: 'GB',
  tb: 'TB',
  kib: 'KiB',
  mib: 'MiB',
  gib: 'GiB',
  tib: 'TiB',
};

/** Convert a unit name such as "mb" or "MiB" to its canonical form. */
export function normalizeByteUnit(unit: string): ByteUnit {
  const found = UNIT_LOOKUP[unit.trim().toLowerCase()];
  if (!found) {
    throw new Error(`Unknown byte unit "${unit}". Use B, KB, MB, GB, TB, KiB, MiB, GiB or TiB.`);
  }
  return found;
}

function formatNumber(value: number): string {
  const rounded = Number(value.toFixed(6));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/** Parse a size such as "1.5 GB" or "1024" (bytes). Decimal and binary units are supported. */
export function parseByteSize(input: string): { bytes: number; unit: ByteUnit } {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter a size, for example "1.5 GB".');
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*([A-Za-z]+)?$/.exec(trimmed);
  if (!match) throw new Error('Invalid byte size. Use a number and an optional unit, for example "1.5 GB" or "512 MiB".');
  const amount = Number(match[1] ?? '');
  if (!Number.isFinite(amount)) throw new Error('Byte size is too large.');
  if (amount < 0) throw new Error('Byte size cannot be negative.');
  const unit = match[2] === undefined ? 'B' : normalizeByteUnit(match[2]);
  const bytes = amount * FACTORS[unit];
  if (!Number.isFinite(bytes)) throw new Error('Byte size is too large.');
  return { bytes, unit };
}

export function formatByteSize(bytes: number, unit: ByteUnit): string {
  return `${formatNumber(bytes / FACTORS[unit])} ${unit}`;
}

/** Convert a size to one unit, for example "1.5 GB" to "MiB". */
export function convertByteSize(input: string, to: ByteUnit): string {
  return formatByteSize(parseByteSize(input).bytes, to);
}

export interface ByteSizeRow {
  unit: ByteUnit;
  value: number;
  text: string;
}

/** Parse a size and return its value in every supported unit. */
export function byteSizeTable(input: string): { input: string; bytes: number; rows: ByteSizeRow[] } {
  const { bytes } = parseByteSize(input);
  return {
    input: input.trim(),
    bytes,
    rows: BYTE_UNITS.map((unit) => {
      const value = bytes / FACTORS[unit];
      return { unit, value, text: `${formatNumber(value)} ${unit}` };
    }),
  };
}

/** Plain-text table of all units, used by the web app and the CLI. */
export function formatByteSizeTable(input: string): string {
  const table = byteSizeTable(input);
  return [`Input: ${table.input}`, `Bytes: ${formatNumber(table.bytes)}`, ...table.rows.map((row) => `${row.unit}: ${row.text}`)].join('\n');
}
