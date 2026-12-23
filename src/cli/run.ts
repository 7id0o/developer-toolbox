import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { errorMessage } from '../lib/errors';
import { formatJson, minifyJson } from '../tools/json';
import { decodeBase64, encodeBase64 } from '../tools/base64';
import { decodeUrlComponent, encodeUrlComponent } from '../tools/url';
import { dateToTimestamp, timestampToDate, type TimestampDetails } from '../tools/timestamp';
import { generateUuids } from '../tools/uuid';
import { removeDuplicateLines, sortLines, textStats, toLowerCaseText, toUpperCaseText, trimWhitespace } from '../tools/text';
import { hashText, type HashAlgorithm } from '../tools/hash';
import { generatePassword, type PasswordOptions } from '../tools/password';
import { convertColor } from '../tools/color';
import { diffLines, formatDiffText, summarizeDiff } from '../tools/diff';
import { decodeHex, encodeHex } from '../tools/hex';
import { decodeBinary, encodeBinary } from '../tools/binary';
import { escapeUnicode, unescapeUnicode } from '../tools/unicode';
import { escapeHtml, unescapeHtml } from '../tools/html';
import { decodeBase64Url, encodeBase64Url } from '../tools/base64url';
import { csvToJson, jsonToCsv } from '../tools/jsoncsv';
import { decodeJwt, formatJwt } from '../tools/jwt';
import { createHmac } from '../tools/hmac';
import {
  toCamelCase,
  toConstantCase,
  toKebabCase,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
} from '../tools/case';
import { slugify } from '../tools/slug';
import { collapseSpaces, removeEmptyLines, stripAllWhitespace, trimLines } from '../tools/whitespace';
import { generateLorem, type LoremUnit } from '../tools/lorem';
import { formatParsedUrl, parseUrl } from '../tools/urlparse';
import { listHttpStatuses, lookupHttpStatus } from '../tools/httpstatus';
import { dotenvToJson, dotenvToShell, jsonToDotenv } from '../tools/dotenv';
import { dateDuration, formatDuration } from '../tools/duration';
import { explainCron } from '../tools/cron';
import { convertBase, formatBase, isBaseName, type BaseName } from '../tools/base';
import { convertByteSize, formatByteSizeTable, normalizeByteUnit } from '../tools/bytes';
import { calculateSubnet, formatSubnet } from '../tools/subnet';
import { generateRandomStrings, type RandomStringOptions } from '../tools/random';
import { checkContrast, formatContrast } from '../tools/contrast';
import { formatChmod, parseChmod } from '../tools/chmod';
import { escapeJsonString, unescapeJsonString } from '../tools/jsonstring';
import { decodeBase32, encodeBase32 } from '../tools/base32';
import { formatMimeInfo, formatMimeList, lookupMime } from '../tools/mime';
import { markdownToHtml } from '../tools/markdown';
import { dateInfo } from '../tools/dateinfo';
import { convertRoman } from '../tools/roman';
import { decodeBasicAuth, encodeBasicAuth } from '../tools/basicauth';
import { calculateAspect } from '../tools/aspect';
import { CLI_CATEGORIES, CLI_TOOLS, findCliTool, searchCliTools, type CliToolInfo } from './catalog';

export const CLI_VERSION = '1.1.0';

export interface CliIO {
  stdout: (text: string) => void;
  stderr: (text: string) => void;
  /** Read all of stdin. Omit in interactive mode so tools do not wait for EOF. */
  readStdin?: () => Promise<string>;
}

interface Context {
  io: CliIO;
  cwd: string;
  env: NodeJS.ProcessEnv;
}

interface ParsedArgs {
  positionals: string[];
  flags: Set<string>;
  options: Map<string, string>;
}

class CliError extends Error {}

const VALUE_OPTIONS = new Set([
  'file',
  'output',
  'indent',
  'secret',
  'from',
  'to',
  'algorithm',
  'count',
  'length',
  'paragraphs',
  'sentences',
  'words',
  'a',
  'b',
  'a-file',
  'b-file',
  'category',
]);

function parseArgs(tokens: string[]): ParsedArgs {
  const args: ParsedArgs = { positionals: [], flags: new Set(), options: new Map() };
  let endOfOptions = false;
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i] as string;
    if (endOfOptions) {
      args.positionals.push(token);
      continue;
    }
    if (token === '--') {
      endOfOptions = true;
      continue;
    }
    if (token === '-h' || token === '--help') {
      args.flags.add('help');
      continue;
    }
    if (token === '-f' || token === '-o') {
      const value = tokens[i + 1];
      if (value === undefined) throw new CliError(`Option ${token} needs a value.`);
      args.options.set(token === '-f' ? 'file' : 'output', value);
      i += 1;
      continue;
    }
    if (token.startsWith('--')) {
      const equals = token.indexOf('=');
      const name = equals === -1 ? token.slice(2) : token.slice(2, equals);
      if (name === '') throw new CliError('Invalid option "--".');
      if (equals !== -1) {
        args.options.set(name, token.slice(equals + 1));
        continue;
      }
      if (VALUE_OPTIONS.has(name)) {
        const value = tokens[i + 1];
        if (value === undefined) throw new CliError(`Option --${name} needs a value.`);
        args.options.set(name, value);
        i += 1;
        continue;
      }
      args.flags.add(name);
      continue;
    }
    if (token.startsWith('-') && token.length > 1 && !/^-[\d.]/.test(token)) {
      throw new CliError(`Unknown option ${token}. Put "--" before input that starts with "-", or use stdin or --file.`);
    }
    args.positionals.push(token);
  }
  return args;
}

function assertAllowed(id: string, args: ParsedArgs, allowedFlags: string[] = [], allowedOptions: string[] = []): void {
  const flagSet = new Set(allowedFlags);
  const optionSet = new Set(['output', ...allowedOptions]);
  for (const flag of args.flags) {
    if (!flagSet.has(flag)) {
      throw new CliError(`Unknown option --${flag} for "${id}". Run "dtb ${id} --help" for usage.`);
    }
  }
  for (const key of args.options.keys()) {
    if (!optionSet.has(key)) {
      throw new CliError(`Unknown option --${key} for "${id}". Run "dtb ${id} --help" for usage.`);
    }
  }
}

function parseInteger(raw: string, label: string): number {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) throw new CliError(`${label} must be a whole number.`);
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) throw new CliError(`${label} is too large.`);
  return value;
}

function readTextFile(cwd: string, file: string): string {
  try {
    return readFileSync(resolve(cwd, file), 'utf8');
  } catch (error) {
    throw new CliError(`Cannot read file "${file}": ${errorMessage(error)}`, { cause: error });
  }
}

async function readStdin(ctx: Context): Promise<string> {
  if (!ctx.io.readStdin) {
    throw new CliError('No input. Add the input as an argument, use --file <path>, or pipe it with stdin.');
  }
  return ctx.io.readStdin();
}

async function readInput(ctx: Context, args: ParsedArgs, positional: string[] = args.positionals): Promise<string> {
  const file = args.options.get('file');
  if (file !== undefined) return readTextFile(ctx.cwd, file);
  if (positional.length > 0) return positional.join(' ');
  return readStdin(ctx);
}

async function codec(
  ctx: Context,
  args: ParsedArgs,
  id: string,
  ops: Record<string, (input: string) => string>,
): Promise<string> {
  assertAllowed(id, args, [], ['file']);
  const op = args.positionals[0];
  const action = op === undefined ? undefined : ops[op];
  const names = Object.keys(ops);
  if (!action) {
    throw new CliError(`Choose an operation: ${names.join(' or ')}. Example: dtb ${id} ${names[0] ?? ''} "hello"`);
  }
  const input = await readInput(ctx, args, args.positionals.slice(1));
  return action(input);
}

function timestampLines(details: TimestampDetails, parsedAs: string): string {
  return [
    `Parsed as: ${parsedAs}`,
    `ISO 8601 (UTC): ${details.iso}`,
    `UTC: ${details.utc}`,
    `Local time: ${details.local}`,
    `Unix seconds: ${details.unixSeconds}`,
    `Unix milliseconds: ${details.unixMilliseconds}`,
  ].join('\n');
}

function generalHelp(): string {
  return [
    `dtb ${CLI_VERSION} — Developer Toolbox CLI`,
    '',
    'Fast, private developer tools in your terminal. All processing happens on this device.',
    '',
    'Usage:',
    '  dtb                                   Open the interactive menu (mouse and keyboard)',
    '  dtb shell                             Open the simple typed shell',
    '  dtb list [--category <name>] [--json] List all tools',
    '  dtb search <query>                    Find tools by name, use or keyword',
    '  dtb <tool> [arguments] [options]      Run a tool',
    '  dtb <tool> --help                     Show usage for one tool',
    '  dtb --version                         Show the version',
    '',
    'Input and output:',
    '  Most text tools read input from an argument, from piped stdin, or from -f/--file <path>.',
    '  Use -o/--output <path> to write the result to a file. Use "--" before input that starts with "-".',
    '',
    'Examples:',
    '  dtb json format \'{"a":1}\'',
    "  printf 'hello' | dtb hash",
    '  dtb base64 encode "Hello, 世界"',
    '  dtb uuid 3',
    '  dtb timestamp 1700000000',
    '  dtb list',
    '',
    `${CLI_TOOLS.length} tools in ${CLI_CATEGORIES.length} categories. Run "dtb list" to see them.`,
  ].join('\n');
}

function toolHelp(tool: CliToolInfo): string {
  return [
    `${tool.name} (dtb ${tool.id})`,
    tool.description,
    '',
    'Usage:',
    `  ${tool.usage}`,
    '',
    'Options:',
    '  -f, --file <path>     Read input from a file (tools that take text input)',
    '  -o, --output <path>   Write the result to a file',
    '  -h, --help            Show this help',
  ].join('\n');
}

function formatToolList(tools: CliToolInfo[]): string {
  const lines = [`Developer Toolbox — ${CLI_TOOLS.length} tools`, ''];
  for (const category of CLI_CATEGORIES) {
    const inCategory = tools.filter((tool) => tool.category === category);
    if (inCategory.length === 0) continue;
    lines.push(category);
    for (const tool of inCategory) {
      lines.push(`  ${tool.id.padEnd(11)} ${tool.name} — ${tool.description}`);
    }
    lines.push('');
  }
  lines.push('Run "dtb <tool> --help" for usage.');
  return lines.join('\n');
}

function listCommand(tokens: string[], io: CliIO): number {
  const args = parseArgs(tokens);
  if (args.flags.has('help')) {
    io.stdout('Usage: dtb list [--category <name>] [--json]\n');
    return 0;
  }
  assertAllowed('list', args, ['json'], ['category']);
  if (args.positionals.length > 0) throw new CliError('"list" does not take arguments. Use "dtb search <query>" to filter.');
  const category = args.options.get('category');
  let tools = CLI_TOOLS;
  if (category !== undefined) {
    const wanted = category.toLowerCase();
    tools = CLI_TOOLS.filter((tool) => tool.category.toLowerCase().includes(wanted));
    if (tools.length === 0) {
      throw new CliError(`No tools in category "${category}". Categories: ${CLI_CATEGORIES.join(', ')}.`);
    }
  }
  if (args.flags.has('json')) {
    const data = tools.map(({ id, name, description, category: cat, usage }) => ({ id, name, description, category: cat, usage }));
    io.stdout(`${JSON.stringify(data, null, 2)}\n`);
  } else {
    io.stdout(`${formatToolList(tools)}\n`);
  }
  return 0;
}

function searchCommand(tokens: string[], io: CliIO): number {
  const query = tokens.join(' ').trim();
  if (query === '') throw new CliError('Enter a search term, for example: dtb search jwt');
  const matches = searchCliTools(query);
  if (matches.length === 0) {
    io.stdout(`No tools match "${query}". Try "dtb list" to see all tools.\n`);
    return 0;
  }
  io.stdout(`${formatToolList(matches)}\n`);
  return 0;
}

function textOperationHelp(): string {
  return 'Choose an operation: stats, upper, lower, dedupe, sort or trim. Example: dtb text upper "hello"';
}

async function runTool(id: string, args: ParsedArgs, ctx: Context): Promise<string> {
  switch (id) {
    case 'json': {
      assertAllowed('json', args, ['minify'], ['file', 'indent']);
      let rest = args.positionals;
      let minify = args.flags.has('minify');
      const first = args.positionals[0];
      if (first === 'format' || first === 'minify') {
        rest = args.positionals.slice(1);
        if (first === 'minify') minify = true;
      }
      if (minify && args.options.has('indent')) throw new CliError('Use --indent with formatting, not with --minify.');
      let indent = 2;
      if (args.options.has('indent')) {
        indent = parseInteger(args.options.get('indent') as string, 'Indent');
        if (indent < 0 || indent > 10) throw new CliError('Indent must be a whole number from 0 to 10.');
      }
      const input = await readInput(ctx, args, rest);
      const result = minify ? minifyJson(input) : formatJson(input, indent);
      if (!result.ok) throw new CliError(result.error);
      return result.value;
    }
    case 'jsoncsv':
      return codec(ctx, args, 'jsoncsv', { 'to-csv': jsonToCsv, 'to-json': csvToJson });
    case 'jsonstring':
      return codec(ctx, args, 'jsonstring', { escape: escapeJsonString, unescape: unescapeJsonString });
    case 'base64':
      return codec(ctx, args, 'base64', { encode: encodeBase64, decode: decodeBase64 });
    case 'base64url':
      return codec(ctx, args, 'base64url', { encode: encodeBase64Url, decode: decodeBase64Url });
    case 'base32':
      return codec(ctx, args, 'base32', { encode: encodeBase32, decode: decodeBase32 });
    case 'url':
      return codec(ctx, args, 'url', { encode: encodeUrlComponent, decode: decodeUrlComponent });
    case 'hex':
      return codec(ctx, args, 'hex', { encode: encodeHex, decode: decodeHex });
    case 'binary':
      return codec(ctx, args, 'binary', { encode: encodeBinary, decode: decodeBinary });
    case 'unicode':
      return codec(ctx, args, 'unicode', { escape: escapeUnicode, unescape: unescapeUnicode });
    case 'html':
      return codec(ctx, args, 'html', { escape: escapeHtml, unescape: unescapeHtml });
    case 'dotenv':
      return codec(ctx, args, 'dotenv', { 'to-json': dotenvToJson, 'to-env': jsonToDotenv, 'to-shell': dotenvToShell });
    case 'urlparse': {
      assertAllowed('urlparse', args, [], ['file']);
      return formatParsedUrl(parseUrl(await readInput(ctx, args)));
    }
    case 'httpstatus': {
      assertAllowed('httpstatus', args, ['list']);
      if (args.flags.has('list')) return listHttpStatuses().map((item) => `${item.code} ${item.title}`).join('\n');
      return lookupHttpStatus(await readInput(ctx, args)).text;
    }
    case 'chmod': {
      assertAllowed('chmod', args, [], ['file']);
      return formatChmod(parseChmod(await readInput(ctx, args)));
    }
    case 'mime': {
      assertAllowed('mime', args, ['list'], ['file']);
      if (args.flags.has('list')) return formatMimeList();
      return formatMimeInfo(lookupMime(await readInput(ctx, args)));
    }
    case 'text': {
      assertAllowed('text', args, ['desc'], ['file']);
      const op = args.positionals[0];
      if (op === undefined) throw new CliError(textOperationHelp());
      const input = await readInput(ctx, args, args.positionals.slice(1));
      switch (op) {
        case 'stats': {
          const stats = textStats(input);
          return [
            `Characters: ${stats.characters}`,
            `Characters (no spaces): ${stats.charactersNoSpaces}`,
            `Words: ${stats.words}`,
            `Lines: ${stats.lines}`,
          ].join('\n');
        }
        case 'upper':
          return toUpperCaseText(input);
        case 'lower':
          return toLowerCaseText(input);
        case 'dedupe':
          return removeDuplicateLines(input);
        case 'sort':
          return sortLines(input, args.flags.has('desc') ? 'desc' : 'asc');
        case 'trim':
          return trimWhitespace(input);
        default:
          throw new CliError(textOperationHelp());
      }
    }
    case 'case': {
      assertAllowed('case', args, [], ['file']);
      const op = args.positionals[0];
      const conversions: Record<string, (input: string) => string> = {
        camel: toCamelCase,
        snake: toSnakeCase,
        kebab: toKebabCase,
        pascal: toPascalCase,
        constant: toConstantCase,
        title: toTitleCase,
        sentence: toSentenceCase,
      };
      const action = op === undefined ? undefined : conversions[op];
      if (!action) {
        throw new CliError(`Choose a case: ${Object.keys(conversions).join(', ')}. Example: dtb case snake "hello World"`);
      }
      return action(await readInput(ctx, args, args.positionals.slice(1)));
    }
    case 'slug': {
      assertAllowed('slug', args, [], ['file']);
      return slugify(await readInput(ctx, args));
    }
    case 'whitespace': {
      assertAllowed('whitespace', args, [], ['file']);
      const op = args.positionals[0];
      const actions: Record<string, (input: string) => string> = {
        collapse: collapseSpaces,
        trim: trimLines,
        blank: removeEmptyLines,
        all: stripAllWhitespace,
      };
      const action = op === undefined ? undefined : actions[op];
      if (!action) throw new CliError('Choose a mode: collapse, trim, blank or all. Example: dtb whitespace collapse "a   b"');
      return action(await readInput(ctx, args, args.positionals.slice(1)));
    }
    case 'lorem': {
      assertAllowed('lorem', args, [], ['paragraphs', 'sentences', 'words']);
      const unitOptions = (['paragraphs', 'sentences', 'words'] as const).filter((key) => args.options.has(key));
      if (unitOptions.length > 1) throw new CliError('Use only one of --paragraphs, --sentences or --words.');
      if (args.positionals.length > 1) throw new CliError('Give one count only. Example: dtb lorem --sentences 3');
      const optionUnit = unitOptions[0];
      if (optionUnit !== undefined && args.positionals.length > 0) {
        throw new CliError('Give the count either as an argument or with a unit option, not both.');
      }
      const unit: LoremUnit = optionUnit ?? 'paragraphs';
      const raw = optionUnit !== undefined ? (args.options.get(optionUnit) as string) : (args.positionals[0] ?? '1');
      if (!/^\d+$/.test(raw.trim())) throw new CliError('Count must be a whole number.');
      return generateLorem(unit, Number(raw.trim()));
    }
    case 'diff': {
      assertAllowed('diff', args, [], ['a', 'b', 'a-file', 'b-file']);
      const literals = args.options.has('a') || args.options.has('b');
      const files = args.options.has('a-file') || args.options.has('b-file');
      if (literals && files) throw new CliError('Use either --a/--b or --a-file/--b-file, not both.');
      let before: string;
      let after: string;
      if (literals) {
        if (!args.options.has('a') || !args.options.has('b')) throw new CliError('Both --a and --b are required when comparing text.');
        before = args.options.get('a') as string;
        after = args.options.get('b') as string;
      } else if (files) {
        if (!args.options.has('a-file') || !args.options.has('b-file')) {
          throw new CliError('Both --a-file and --b-file are required when comparing files.');
        }
        before = readTextFile(ctx.cwd, args.options.get('a-file') as string);
        after = readTextFile(ctx.cwd, args.options.get('b-file') as string);
      } else {
        if (args.positionals.length !== 2) {
          throw new CliError('diff needs two files: dtb diff before.txt after.txt (or use --a "text" --b "text").');
        }
        before = readTextFile(ctx.cwd, args.positionals[0] as string);
        after = readTextFile(ctx.cwd, args.positionals[1] as string);
      }
      const ops = diffLines(before, after);
      const summary = summarizeDiff(ops);
      return `${formatDiffText(ops)}\n\nAdded: ${summary.added}, removed: ${summary.removed}, unchanged: ${summary.unchanged}`;
    }
    case 'markdown': {
      assertAllowed('markdown', args, [], ['file']);
      return markdownToHtml(await readInput(ctx, args));
    }
    case 'timestamp': {
      assertAllowed('timestamp', args, [], ['file']);
      const input = (await readInput(ctx, args)).trim();
      if (/^-?\d+(\.\d+)?$/.test(input)) {
        const details = timestampToDate(input);
        return timestampLines(details, `Unix timestamp (${details.unit})`);
      }
      return timestampLines(dateToTimestamp(input), 'Date string');
    }
    case 'uuid': {
      assertAllowed('uuid', args, [], ['count']);
      if (args.positionals.length > 1) throw new CliError('Give one count only. Example: dtb uuid 3');
      const raw = args.options.get('count') ?? args.positionals[0] ?? '1';
      return generateUuids(parseInteger(raw, 'Count')).join('\n');
    }
    case 'duration': {
      assertAllowed('duration', args);
      if (args.positionals.length !== 2) {
        throw new CliError('duration needs two dates: dtb duration 2024-01-01 2024-12-31 (quote dates that contain spaces).');
      }
      return formatDuration(dateDuration(args.positionals[0] as string, args.positionals[1] as string));
    }
    case 'cron': {
      assertAllowed('cron', args, [], ['file', 'count']);
      const count = parseInteger(args.options.get('count') ?? '5', 'Count');
      return explainCron(await readInput(ctx, args), new Date(), count);
    }
    case 'dateinfo': {
      assertAllowed('dateinfo', args, [], ['file']);
      return dateInfo(await readInput(ctx, args));
    }
    case 'base': {
      assertAllowed('base', args, [], ['from', 'to']);
      const fromRaw = (args.options.get('from') ?? 'auto').toLowerCase();
      if (fromRaw !== 'auto' && !isBaseName(fromRaw)) throw new CliError('--from must be one of: auto, bin, oct, dec, hex.');
      const toRaw = (args.options.get('to') ?? 'all').toLowerCase();
      if (toRaw !== 'all' && !isBaseName(toRaw)) throw new CliError('--to must be one of: all, bin, oct, dec, hex.');
      const result = convertBase(await readInput(ctx, args), fromRaw);
      if (toRaw === 'all') {
        return [`bin: ${result.bin}`, `oct: ${result.oct}`, `dec: ${result.dec}`, `hex: ${result.hex}`].join('\n');
      }
      const target = toRaw as BaseName;
      return formatBase(result.value, target, target !== 'dec');
    }
    case 'bytes': {
      assertAllowed('bytes', args, [], ['file', 'to']);
      const input = await readInput(ctx, args);
      const to = args.options.get('to');
      if (to !== undefined) return convertByteSize(input, normalizeByteUnit(to));
      return formatByteSizeTable(input);
    }
    case 'subnet': {
      assertAllowed('subnet', args, [], ['file']);
      return formatSubnet(calculateSubnet(await readInput(ctx, args)));
    }
    case 'roman': {
      assertAllowed('roman', args, [], ['file']);
      return convertRoman(await readInput(ctx, args));
    }
    case 'hash': {
      assertAllowed('hash', args, [], ['file']);
      let rest = args.positionals;
      let algorithm: HashAlgorithm = 'SHA-256';
      const first = args.positionals[0]?.toLowerCase();
      if (first === 'sha256' || first === 'sha512') {
        algorithm = first === 'sha512' ? 'SHA-512' : 'SHA-256';
        rest = args.positionals.slice(1);
      }
      const input = await readInput(ctx, args, rest);
      return hashText(input, algorithm);
    }
    case 'hmac': {
      assertAllowed('hmac', args, [], ['file', 'secret', 'algorithm']);
      const message = await readInput(ctx, args);
      const secret = args.options.get('secret') ?? ctx.env.DTB_SECRET;
      if (secret === undefined || secret === '') {
        throw new CliError('Secret key is missing. Use --secret <key> or set the DTB_SECRET environment variable.');
      }
      const algoRaw = (args.options.get('algorithm') ?? 'sha256').toLowerCase();
      let algorithm: 'SHA-256' | 'SHA-512';
      if (algoRaw === 'sha256' || algoRaw === 'sha-256') algorithm = 'SHA-256';
      else if (algoRaw === 'sha512' || algoRaw === 'sha-512') algorithm = 'SHA-512';
      else throw new CliError('--algorithm must be sha256 or sha512.');
      return createHmac(message, secret, algorithm);
    }
    case 'password':
    case 'random': {
      assertAllowed(
        id,
        args,
        ['no-lowercase', 'no-uppercase', 'no-numbers', 'no-symbols'],
        id === 'password' ? ['length'] : ['length', 'count'],
      );
      if (args.positionals.length > 1) throw new CliError('Give one length only. Example: dtb random 24 --count 3');
      const rawLength = args.options.get('length') ?? args.positionals[0] ?? (id === 'password' ? '20' : '32');
      const length = parseInteger(rawLength, 'Length');
      const categoryOptions: PasswordOptions = {
        length,
        lowercase: !args.flags.has('no-lowercase'),
        uppercase: !args.flags.has('no-uppercase'),
        numbers: !args.flags.has('no-numbers'),
        symbols: !args.flags.has('no-symbols'),
      };
      if (id === 'password') return generatePassword(categoryOptions);
      const count = parseInteger(args.options.get('count') ?? '1', 'Count');
      const options: RandomStringOptions = categoryOptions;
      return generateRandomStrings(count, options).join('\n');
    }
    case 'jwt': {
      assertAllowed('jwt', args, [], ['file']);
      return formatJwt(decodeJwt(await readInput(ctx, args)));
    }
    case 'basicauth':
      return codec(ctx, args, 'basicauth', { encode: encodeBasicAuth, decode: decodeBasicAuth });
    case 'color': {
      assertAllowed('color', args);
      const color = convertColor(await readInput(ctx, args));
      return [`HEX: ${color.hex}`, `RGB: ${color.rgbString}`, `HSL: ${color.hslString}`].join('\n');
    }
    case 'contrast': {
      assertAllowed('contrast', args);
      if (args.positionals.length !== 2) {
        throw new CliError('contrast needs two colors: dtb contrast "#777777" "#ffffff" (quote colors that contain spaces).');
      }
      return formatContrast(checkContrast(args.positionals[0] as string, args.positionals[1] as string));
    }
    case 'aspect': {
      assertAllowed('aspect', args, [], ['file']);
      return calculateAspect(await readInput(ctx, args));
    }
    default:
      throw new CliError(`Tool "${id}" is not available in the CLI.`);
  }
}

export async function runCli(
  argv: string[],
  io: CliIO,
  cwd: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env,
): Promise<number> {
  const ctx: Context = { io, cwd, env };
  try {
    if (argv.length === 0) {
      io.stdout(`${generalHelp()}\n`);
      return 0;
    }
    const [first, ...rest] = argv as [string, ...string[]];
    if (first === '--help' || first === '-h' || first === 'help') {
      const topic = rest[0];
      const tool = topic === undefined ? undefined : findCliTool(topic);
      io.stdout(`${tool ? toolHelp(tool) : generalHelp()}\n`);
      return 0;
    }
    if (first === '--version' || first === '-v' || first === 'version') {
      io.stdout(`dtb ${CLI_VERSION}\n`);
      return 0;
    }
    if (first === 'list') return listCommand(rest, io);
    if (first === 'search') return searchCommand(rest, io);

    const tool = findCliTool(first);
    if (!tool) {
      const lower = first.toLowerCase();
      let suggestions = searchCliTools(first).slice(0, 3).map((item) => item.id);
      if (suggestions.length === 0) {
        suggestions = CLI_TOOLS.filter((item) => item.id.startsWith(lower) || lower.startsWith(item.id))
          .slice(0, 3)
          .map((item) => item.id);
      }
      let message = `Unknown command or tool: "${first}". Run "dtb list" to see all tools.`;
      if (suggestions.length > 0) message += ` Did you mean: ${suggestions.join(', ')}?`;
      throw new CliError(message);
    }
    const args = parseArgs(rest);
    if (args.flags.has('help')) {
      io.stdout(`${toolHelp(tool)}\n`);
      return 0;
    }
    const result = await runTool(tool.id, args, ctx);
    const outputFile = args.options.get('output');
    if (outputFile !== undefined) {
      try {
        writeFileSync(resolve(cwd, outputFile), result === '' || result.endsWith('\n') ? result : `${result}\n`, 'utf8');
      } catch (error) {
        throw new CliError(`Cannot write file "${outputFile}": ${errorMessage(error)}`, { cause: error });
      }
    } else if (result !== '') {
      io.stdout(result.endsWith('\n') ? result : `${result}\n`);
    }
    return 0;
  } catch (error) {
    io.stderr(`error: ${errorMessage(error)}\n`);
    return 1;
  }
}

