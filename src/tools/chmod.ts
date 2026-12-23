export interface ChmodInfo {
  octal: string;
  symbolic: string;
  special: string;
  command: string;
}

const SYMBOLIC_PATTERN = /^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/;

function has(bits: number, flag: number): boolean {
  return (bits & flag) !== 0;
}

function digitToTriad(digit: number, special: 'setuid' | 'setgid' | 'sticky' | null): string {
  const read = has(digit, 4) ? 'r' : '-';
  const write = has(digit, 2) ? 'w' : '-';
  const execute = has(digit, 1);
  let third: string;
  if (special === 'setuid') third = execute ? 's' : 'S';
  else if (special === 'setgid') third = execute ? 's' : 'S';
  else if (special === 'sticky') third = execute ? 't' : 'T';
  else third = execute ? 'x' : '-';
  return `${read}${write}${third}`;
}

function makeInfo(specialDigit: number, user: number, group: number, other: number): ChmodInfo {
  const symbolic =
    digitToTriad(user, has(specialDigit, 4) ? 'setuid' : null) +
    digitToTriad(group, has(specialDigit, 2) ? 'setgid' : null) +
    digitToTriad(other, has(specialDigit, 1) ? 'sticky' : null);
  const specialNames: string[] = [];
  if (has(specialDigit, 4)) specialNames.push('setuid');
  if (has(specialDigit, 2)) specialNames.push('setgid');
  if (has(specialDigit, 1)) specialNames.push('sticky');
  const numeric = `${user}${group}${other}`;
  return {
    octal: `${specialDigit}${numeric}`,
    symbolic,
    special: specialNames.length > 0 ? specialNames.join(', ') : 'none',
    command: `chmod ${numeric} file`,
  };
}

function parseOctal(input: string): ChmodInfo {
  const digits = input.length === 3 ? `0${input}` : input;
  return makeInfo(Number(digits[0]), Number(digits[1]), Number(digits[2]), Number(digits[3]));
}

function parseSymbolic(input: string): ChmodInfo {
  let trimmed = input;
  if (trimmed.length === 10 && /^[-dl]/.test(trimmed)) trimmed = trimmed.slice(1);
  if (!SYMBOLIC_PATTERN.test(trimmed)) {
    throw new Error('Invalid symbolic mode. Use 9 characters such as rwxr-xr-x (each group is read, write, execute; s/S and t/T set special bits).');
  }
  const user = trimmed.slice(0, 3);
  const group = trimmed.slice(3, 6);
  const other = trimmed.slice(6, 9);
  const triadValue = (triad: string, specialThird: string): { value: number; special: boolean } => {
    let value = 0;
    if (triad[0] === 'r') value += 4;
    if (triad[1] === 'w') value += 2;
    const third = triad[2] ?? '-';
    if (third === 'x' || third === 's' || third === 't') value += 1;
    return { value, special: third === specialThird || third === specialThird.toUpperCase() };
  };
  const u = triadValue(user, 's');
  const g = triadValue(group, 's');
  const o = triadValue(other, 't');
  const specialDigit = (u.special ? 4 : 0) + (g.special ? 2 : 0) + (o.special ? 1 : 0);
  return makeInfo(specialDigit, u.value, g.value, o.value);
}

/** Parse an octal mode (755, 0755, 4755) or a symbolic mode (rwxr-xr-x, -rwxr-xr-x). */
export function parseChmod(input: string): ChmodInfo {
  const trimmed = input.trim();
  if (trimmed === '') throw new Error('Input is empty. Enter an octal mode such as 755 or a symbolic mode such as rwxr-xr-x.');
  if (/^[0-7]{3,4}$/.test(trimmed)) return parseOctal(trimmed);
  if (/^[-dl]?[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(trimmed)) return parseSymbolic(trimmed);
  if (/^\d+$/.test(trimmed)) {
    throw new Error('Invalid octal mode. Use 3 or 4 digits from 0 to 7, for example 755 or 0755.');
  }
  return parseSymbolic(trimmed);
}

/** Plain-text result used by the web app and the CLI. */
export function formatChmod(info: ChmodInfo): string {
  return [`Octal: ${info.octal}`, `Symbolic: ${info.symbolic}`, `Special bits: ${info.special}`, `Command: ${info.command}`].join('\n');
}
