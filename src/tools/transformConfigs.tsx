import { createTransformTool, type TransformMode } from './TransformTool';
import { encodeHex, decodeHex } from './hex';
import { encodeBinary, decodeBinary } from './binary';
import { escapeUnicode, unescapeUnicode } from './unicode';
import { escapeHtml, unescapeHtml } from './html';
import { encodeBase64Url, decodeBase64Url } from './base64url';
import { csvToJson, jsonToCsv } from './jsoncsv';
import {
  toCamelCase,
  toConstantCase,
  toKebabCase,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
} from './case';
import { slugify } from './slug';
import { collapseSpaces, removeEmptyLines, stripAllWhitespace, trimLines } from './whitespace';
import { generateLorem, type LoremUnit } from './lorem';
import { formatParsedUrl, parseUrl } from './urlparse';
import { lookupHttpStatus } from './httpstatus';
import { dotenvToJson, dotenvToShell, jsonToDotenv } from './dotenv';
import { explainCron } from './cron';
import { convertBase, formatBase } from './base';
import { formatByteSizeTable } from './bytes';
import { calculateSubnet, formatSubnet } from './subnet';
import { formatChmod, parseChmod } from './chmod';
import { escapeJsonString, unescapeJsonString } from './jsonstring';
import { decodeBase32, encodeBase32 } from './base32';
import { formatMimeInfo, formatMimeList, lookupMime } from './mime';
import { markdownToHtml } from './markdown';
import { dateInfo } from './dateinfo';
import { convertRoman } from './roman';
import { decodeBasicAuth, encodeBasicAuth } from './basicauth';
import { calculateAspect } from './aspect';

const ENCODE_EXAMPLE = 'Hello, 世界 👋';

export const HexTool = createTransformTool({
  title: 'Hex Encoder / Decoder',
  description: 'Encode UTF-8 text to hexadecimal and decode hex back to text.',
  inputId: 'hex-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  runLabel: 'Run',
  modes: [
    {
      id: 'encode',
      label: 'Encode',
      example: ENCODE_EXAMPLE,
      placeholder: 'Text to encode, for example: Hello, 世界 👋',
      success: 'Text encoded to hex (UTF-8).',
      action: encodeHex,
    },
    {
      id: 'decode',
      label: 'Decode',
      example: encodeHex(ENCODE_EXAMPLE),
      placeholder: 'Hex to decode, for example: 48656c6c6f',
      success: 'Hex decoded to text (UTF-8).',
      action: decodeHex,
    },
  ],
});

export const BinaryTool = createTransformTool({
  title: 'Binary Encoder / Decoder',
  description: 'Encode UTF-8 text to 8-bit binary and decode binary back to text.',
  inputId: 'binary-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'encode',
      label: 'Encode',
      example: 'Hi 👋',
      placeholder: 'Text to encode, for example: Hi 👋',
      success: 'Text encoded to binary (UTF-8).',
      action: encodeBinary,
    },
    {
      id: 'decode',
      label: 'Decode',
      example: encodeBinary('Hi 👋'),
      placeholder: 'Binary to decode, for example: 01001000 01101001',
      success: 'Binary decoded to text (UTF-8).',
      action: decodeBinary,
    },
  ],
});

export const UnicodeTool = createTransformTool({
  title: 'Unicode Escape / Unescape',
  description: 'Escape non-ASCII characters as \\uXXXX or \\u{...}, or decode those escapes back to text.',
  inputId: 'unicode-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'escape',
      label: 'Escape',
      example: 'café 😀',
      placeholder: 'Text to escape, for example: café 😀',
      success: 'Text escaped as Unicode sequences.',
      action: escapeUnicode,
    },
    {
      id: 'unescape',
      label: 'Unescape',
      example: 'caf\\u00E9 \\u{1F600}',
      placeholder: 'Escapes to decode, for example: caf\\u00E9',
      success: 'Unicode escapes decoded to text.',
      action: unescapeUnicode,
    },
  ],
});

export const HtmlTool = createTransformTool({
  title: 'HTML Entity Encoder / Decoder',
  description: 'Escape HTML-sensitive characters and decode named or numeric entities.',
  inputId: 'html-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'escape',
      label: 'Escape',
      example: `<p class="note">Tom & Jerry's</p>`,
      placeholder: 'HTML or text to escape',
      success: 'Text escaped as HTML entities.',
      action: escapeHtml,
    },
    {
      id: 'unescape',
      label: 'Unescape',
      example: '&lt;p&gt;Hi &amp; bye&lt;/p&gt;',
      placeholder: 'Entities to decode, for example: &lt;p&gt;Hi&lt;/p&gt;',
      success: 'HTML entities decoded to text.',
      action: unescapeHtml,
    },
  ],
});

export const Base64UrlTool = createTransformTool({
  title: 'Base64URL Converter',
  description: 'Encode UTF-8 text to URL-safe Base64 without padding and decode it back.',
  inputId: 'base64url-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'encode',
      label: 'Encode',
      example: ENCODE_EXAMPLE,
      placeholder: 'Text to encode, for example: Hello, 世界 👋',
      success: 'Text encoded to Base64URL (UTF-8, no padding).',
      action: encodeBase64Url,
    },
    {
      id: 'decode',
      label: 'Decode',
      example: encodeBase64Url(ENCODE_EXAMPLE),
      placeholder: 'Base64URL to decode, for example: aGVsbG8',
      success: 'Base64URL decoded to text (UTF-8).',
      action: decodeBase64Url,
    },
  ],
});

export const JsonCsvTool = createTransformTool({
  title: 'JSON / CSV Converter',
  description: 'Convert a JSON array of objects to CSV, or CSV with a header row to a JSON array.',
  inputId: 'jsoncsv-input',
  inputLabel: 'Input',
  inputRows: 8,
  outputRows: 8,
  modes: [
    {
      id: 'to-csv',
      label: 'JSON to CSV',
      example: '[{"name":"Ada","role":"Engineer"},{"name":"Linus","lang":"C"}]',
      placeholder: 'JSON array of objects, for example: [{"name":"Ada","role":"Engineer"}]',
      success: 'JSON converted to CSV. Values are separated by commas; text cells are quoted when needed.',
      action: jsonToCsv,
    },
    {
      id: 'to-json',
      label: 'CSV to JSON',
      example: 'name,role\nAda,Engineer\nLinus,"C, creator"',
      placeholder: 'CSV with a header row, for example: name,role',
      success: 'CSV converted to JSON. All values are kept as strings.',
      action: csvToJson,
    },
  ],
});

const CASE_EXAMPLE = 'hello World_test-value 2';

const CASE_MODES: Array<{ id: string; label: string; action: (input: string) => string }> = [
  { id: 'camel', label: 'camelCase', action: toCamelCase },
  { id: 'snake', label: 'snake_case', action: toSnakeCase },
  { id: 'kebab', label: 'kebab-case', action: toKebabCase },
  { id: 'pascal', label: 'PascalCase', action: toPascalCase },
  { id: 'constant', label: 'CONSTANT_CASE', action: toConstantCase },
  { id: 'title', label: 'Title Case', action: toTitleCase },
  { id: 'sentence', label: 'Sentence case', action: toSentenceCase },
];

const caseModes: TransformMode[] = CASE_MODES.map((item) => ({
  id: item.id,
  label: item.label,
  example: CASE_EXAMPLE,
  placeholder: 'Text to convert, for example: hello World_test-value',
  success: `Converted to ${item.label}.`,
  action: item.action,
}));

export const CaseTool = createTransformTool({
  title: 'Case Converter',
  description: 'Change text between camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE, Title Case and Sentence case.',
  inputId: 'case-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 4,
  runLabel: 'Convert',
  modes: caseModes,
});

export const SlugTool = createTransformTool({
  title: 'Slug Generator',
  description: 'Turn a title into a lowercase, URL-friendly slug. Accents are removed.',
  inputId: 'slug-input',
  inputLabel: 'Title or text',
  singleLine: true,
  runLabel: 'Create slug',
  modes: [
    {
      id: 'slug',
      label: 'Create slug',
      example: 'Hello, World! Café & Tea',
      placeholder: 'For example: Hello, World! Café & Tea',
      success: 'Slug created.',
      action: slugify,
    },
  ],
});

const WHITESPACE_EXAMPLE = '  hello   world  \n\n  second    line  ';

export const WhitespaceTool = createTransformTool({
  title: 'Whitespace Cleaner',
  description: 'Collapse extra spaces, trim each line, remove blank lines or strip all whitespace.',
  inputId: 'whitespace-input',
  inputLabel: 'Input',
  inputRows: 8,
  outputRows: 6,
  modes: [
    {
      id: 'collapse',
      label: 'Collapse spaces',
      example: WHITESPACE_EXAMPLE,
      placeholder: 'Text with extra spaces',
      success: 'Extra spaces and tabs collapsed; outer blank lines removed.',
      action: collapseSpaces,
    },
    {
      id: 'trim',
      label: 'Trim lines',
      example: WHITESPACE_EXAMPLE,
      placeholder: 'Text with leading or trailing spaces',
      success: 'Each line trimmed; outer blank lines removed.',
      action: trimLines,
    },
    {
      id: 'blank',
      label: 'Remove blank lines',
      example: WHITESPACE_EXAMPLE,
      placeholder: 'Text with blank lines',
      success: 'Blank lines removed.',
      action: removeEmptyLines,
    },
    {
      id: 'all',
      label: 'Remove all whitespace',
      example: WHITESPACE_EXAMPLE,
      placeholder: 'Text with spaces and line breaks',
      success: 'All whitespace removed.',
      action: stripAllWhitespace,
    },
  ],
});

function loremAction(unit: LoremUnit): (input: string) => string {
  return (input) => {
    const trimmed = input.trim();
    if (trimmed === '') throw new Error('Count is empty. Enter a whole number first.');
    if (!/^\d+$/.test(trimmed)) throw new Error('Count must be a whole number.');
    return generateLorem(unit, Number(trimmed));
  };
}

export const LoremTool = createTransformTool({
  title: 'Lorem Ipsum Generator',
  description: 'Generate placeholder paragraphs, sentences or words from the classic Lorem ipsum text.',
  inputId: 'lorem-input',
  inputLabel: 'Count',
  defaultInput: '1',
  singleLine: true,
  runLabel: 'Generate',
  outputRows: 10,
  placeholder: 'Count, for example: 2',
  modes: [
    {
      id: 'paragraphs',
      label: 'Paragraphs',
      example: '2',
      success: 'Paragraphs generated (1 to 20 allowed).',
      action: loremAction('paragraphs'),
    },
    {
      id: 'sentences',
      label: 'Sentences',
      example: '3',
      success: 'Sentences generated (1 to 50 allowed).',
      action: loremAction('sentences'),
    },
    {
      id: 'words',
      label: 'Words',
      example: '10',
      success: 'Words generated (1 to 200 allowed).',
      action: loremAction('words'),
    },
  ],
});

export const UrlParseTool = createTransformTool({
  title: 'URL Parser',
  description: 'Break a URL into protocol, host, port, path, query parameters and fragment.',
  inputId: 'urlparse-input',
  inputLabel: 'URL',
  singleLine: true,
  runLabel: 'Parse',
  outputRows: 12,
  modes: [
    {
      id: 'parse',
      label: 'Parse URL',
      example: 'https://example.com:8080/search?q=hello+world&page=2#results',
      placeholder: 'For example: https://example.com/path?x=1',
      success: 'URL parsed. Query parameters are shown decoded.',
      action: (input) => formatParsedUrl(parseUrl(input)),
    },
  ],
});

export const HttpStatusTool = createTransformTool({
  title: 'HTTP Status Lookup',
  description: 'Look up what an HTTP status code means and which category it belongs to.',
  inputId: 'httpstatus-input',
  inputLabel: 'Status code',
  singleLine: true,
  runLabel: 'Look up',
  outputRows: 4,
  modes: [
    {
      id: 'lookup',
      label: 'Look up',
      example: '404',
      placeholder: 'For example: 404',
      success: 'Status code found.',
      action: (input) => lookupHttpStatus(input).text,
    },
  ],
});

export const DotenvTool = createTransformTool({
  title: '.env Converter',
  description: 'Convert .env files to JSON, JSON objects to .env lines, or .env files to shell export lines.',
  inputId: 'dotenv-input',
  inputLabel: 'Input',
  inputRows: 8,
  outputRows: 8,
  modes: [
    {
      id: 'to-json',
      label: 'To JSON',
      example: '# app settings\nAPP_NAME=developer-toolbox\nexport PORT=3000\nGREETING="hello world"',
      placeholder: 'For example: PORT=3000',
      success: '.env converted to JSON.',
      action: dotenvToJson,
    },
    {
      id: 'to-env',
      label: 'To .env',
      example: '{"APP_NAME":"developer-toolbox","PORT":3000,"GREETING":"hello world"}',
      placeholder: 'JSON object, for example: {"PORT":3000}',
      success: 'JSON converted to .env lines.',
      action: jsonToDotenv,
    },
    {
      id: 'to-shell',
      label: 'To shell',
      example: 'APP_NAME=developer-toolbox\nGREETING="hello world"',
      placeholder: 'For example: GREETING="hello world"',
      success: '.env converted to shell export lines.',
      action: dotenvToShell,
    },
  ],
});

export const CronTool = createTransformTool({
  title: 'Cron Expression Explainer',
  description: 'Explain a five-field cron expression and list its next runs in your local time zone.',
  inputId: 'cron-input',
  inputLabel: 'Cron expression',
  inputRows: 2,
  outputRows: 12,
  runLabel: 'Explain',
  placeholder: 'minute hour day-of-month month day-of-week, for example: */15 9-17 * * 1-5',
  modes: [
    {
      id: 'explain',
      label: 'Explain',
      example: '*/15 9-17 * * 1-5',
      success: 'Cron expression explained. Next runs use the local time zone.',
      action: (input) => explainCron(input),
    },
  ],
});

type BaseTarget = 'all' | 'bin' | 'oct' | 'dec' | 'hex';

const BASE_MODE_DEFS: Array<{ id: string; label: string; target: BaseTarget }> = [
  { id: 'all', label: 'All bases', target: 'all' },
  { id: 'bin', label: 'Binary', target: 'bin' },
  { id: 'oct', label: 'Octal', target: 'oct' },
  { id: 'dec', label: 'Decimal', target: 'dec' },
  { id: 'hex', label: 'Hexadecimal', target: 'hex' },
];

function baseAction(target: 'all' | 'bin' | 'oct' | 'dec' | 'hex'): (input: string) => string {
  return (input) => {
    const result = convertBase(input);
    if (target === 'all') {
      return [`bin: ${result.bin}`, `oct: ${result.oct}`, `dec: ${result.dec}`, `hex: ${result.hex}`].join('\n');
    }
    return formatBase(result.value, target, target !== 'dec');
  };
}

export const BaseTool = createTransformTool({
  title: 'Number Base Converter',
  description: 'Convert integers between binary, octal, decimal and hexadecimal, including values above 2^53.',
  inputId: 'base-input',
  inputLabel: 'Number',
  singleLine: true,
  runLabel: 'Convert',
  outputRows: 5,
  placeholder: 'For example: 255, 0xff, 0b1010 or 0o77',
  modes: BASE_MODE_DEFS.map((item) => ({
    id: item.id,
    label: item.label,
    example: item.id === 'bin' ? '0b11111111' : item.id === 'oct' ? '0o377' : item.id === 'hex' ? '0xff' : '255',
    success:
      item.id === 'all'
        ? 'Converted to all bases. A 0b, 0o or 0x prefix selects the input base.'
        : `Converted to ${item.label.toLowerCase()}. A 0b, 0o or 0x prefix selects the input base.`,
    action: baseAction(item.target),
  })),
});

export const BytesTool = createTransformTool({
  title: 'Byte Size Converter',
  description: 'Convert byte sizes between decimal (KB, MB, GB) and binary (KiB, MiB, GiB) units.',
  inputId: 'bytes-input',
  inputLabel: 'Size',
  singleLine: true,
  runLabel: 'Convert',
  outputRows: 12,
  modes: [
    {
      id: 'convert',
      label: 'Convert',
      example: '1.5 GB',
      placeholder: 'For example: 1.5 GB or 512 MiB',
      success: 'Size converted. KB/MB/GB use powers of 1000; KiB/MiB/GiB use powers of 1024.',
      action: formatByteSizeTable,
    },
  ],
});

export const SubnetTool = createTransformTool({
  title: 'IPv4 Subnet Calculator',
  description: 'Calculate the network, broadcast, netmask and host range for an IPv4 CIDR value.',
  inputId: 'subnet-input',
  inputLabel: 'IPv4 CIDR',
  singleLine: true,
  runLabel: 'Calculate',
  outputRows: 12,
  modes: [
    {
      id: 'calculate',
      label: 'Calculate',
      example: '192.168.1.10/24',
      placeholder: 'For example: 192.168.1.10/24',
      success: 'Subnet calculated.',
      action: (input) => formatSubnet(calculateSubnet(input)),
    },
  ],
});

export const ChmodTool = createTransformTool({
  title: 'Chmod Calculator',
  description: 'Convert between octal permissions such as 755 and symbolic modes such as rwxr-xr-x.',
  inputId: 'chmod-input',
  inputLabel: 'Mode',
  singleLine: true,
  runLabel: 'Convert',
  outputRows: 5,
  modes: [
    {
      id: 'convert',
      label: 'Convert',
      example: '755',
      placeholder: 'For example: 755 or rwxr-xr-x',
      success: 'Permissions converted.',
      action: (input) => formatChmod(parseChmod(input)),
    },
  ],
});

export const JsonStringTool = createTransformTool({
  title: 'JSON String Escape / Unescape',
  description: 'Escape text as a quoted JSON string literal, or decode a JSON string back to text.',
  inputId: 'jsonstring-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'escape',
      label: 'Escape',
      example: 'Hello "world"!\nLine 2',
      placeholder: 'Text to escape as a JSON string',
      success: 'Text escaped as a JSON string literal.',
      action: escapeJsonString,
    },
    {
      id: 'unescape',
      label: 'Unescape',
      example: JSON.stringify('Hello "world"!\nLine 2'),
      placeholder: 'JSON string literal or escaped text, for example: "Hi\\nThere"',
      success: 'JSON string decoded to text.',
      action: unescapeJsonString,
    },
  ],
});

export const Base32Tool = createTransformTool({
  title: 'Base32 Encoder / Decoder',
  description: 'Encode UTF-8 text to RFC 4648 Base32 and decode Base32 back to text.',
  inputId: 'base32-input',
  inputLabel: 'Input',
  inputRows: 6,
  outputRows: 6,
  modes: [
    {
      id: 'encode',
      label: 'Encode',
      example: 'Hello, 世界 👋',
      placeholder: 'Text to encode, for example: Hello, 世界 👋',
      success: 'Text encoded to Base32 (RFC 4648, padded).',
      action: encodeBase32,
    },
    {
      id: 'decode',
      label: 'Decode',
      example: 'MZXW6YTBOI======',
      placeholder: 'Base32 to decode, for example: MZXW6YTBOI======',
      success: 'Base32 decoded to text (UTF-8).',
      action: decodeBase32,
    },
  ],
});

export const MimeTool = createTransformTool({
  title: 'MIME Type Lookup',
  description: 'Find the MIME type for a file extension or the file extensions for a MIME type.',
  inputId: 'mime-input',
  inputLabel: 'Extension or MIME type',
  singleLine: true,
  runLabel: 'Find',
  outputRows: 8,
  modes: [
    {
      id: 'lookup',
      label: 'Look up',
      example: 'json',
      placeholder: 'For example: json, .png or application/json',
      success: 'MIME type found.',
      action: (input) => formatMimeInfo(lookupMime(input)),
    },
    {
      id: 'list',
      label: 'List all',
      example: '',
      success: 'All supported MIME types listed.',
      action: () => formatMimeList(),
    },
  ],
});

export const MarkdownTool = createTransformTool({
  title: 'Markdown to HTML',
  description: 'Convert Markdown headings, lists, links, quotes, code and emphasis to safe HTML.',
  inputId: 'markdown-input',
  inputLabel: 'Markdown',
  inputRows: 8,
  outputRows: 10,
  runLabel: 'Convert',
  modes: [
    {
      id: 'convert',
      label: 'Convert',
      example: '# Hello\n\nThis is **bold** and *italic* with `code`.\n\n- one\n- two\n\n> A quote',
      placeholder: 'Markdown to convert, for example: # Title',
      success: 'Markdown converted to HTML. Raw HTML is escaped for safety.',
      action: markdownToHtml,
    },
  ],
});

export const DateInfoTool = createTransformTool({
  title: 'Date Info & Week Number',
  description: 'Show the weekday, ISO week number, day of year, quarter and leap year for a date.',
  inputId: 'dateinfo-input',
  inputLabel: 'Date',
  singleLine: true,
  runLabel: 'Show info',
  outputRows: 12,
  modes: [
    {
      id: 'info',
      label: 'Show info',
      example: '2026-12-21',
      placeholder: 'For example: 2024-01-31 or 2024-01-31T12:00:00Z',
      success: 'Date details calculated in UTC.',
      action: dateInfo,
    },
  ],
});

export const RomanTool = createTransformTool({
  title: 'Roman Numeral Converter',
  description: 'Convert numbers from 1 to 3999 to Roman numerals and Roman numerals back to numbers.',
  inputId: 'roman-input',
  inputLabel: 'Number or Roman numeral',
  singleLine: true,
  runLabel: 'Convert',
  outputRows: 2,
  modes: [
    {
      id: 'convert',
      label: 'Convert',
      example: '1994',
      placeholder: 'For example: 1994 or MCMXCIV',
      success: 'Roman numeral converted.',
      action: convertRoman,
    },
  ],
});

export const BasicAuthTool = createTransformTool({
  title: 'Basic Auth Generator',
  description: 'Create an HTTP Basic Authorization header from username:password, or decode one back to credentials.',
  inputId: 'basicauth-input',
  inputLabel: 'Input',
  inputRows: 5,
  outputRows: 5,
  modes: [
    {
      id: 'encode',
      label: 'Generate',
      example: 'ada:secret',
      placeholder: 'username:password, for example: ada:secret',
      success: 'Basic Authorization header created. Basic Auth is not encryption; use HTTPS.',
      action: encodeBasicAuth,
    },
    {
      id: 'decode',
      label: 'Decode',
      example: 'Authorization: Basic YWRhOnNlY3JldA==',
      placeholder: 'Authorization header, Basic value or Base64 token',
      success: 'Basic Auth credentials decoded.',
      action: decodeBasicAuth,
    },
  ],
});

export const AspectTool = createTransformTool({
  title: 'Aspect Ratio Calculator',
  description: 'Find the simplified ratio, decimal value and orientation from a size or ratio such as 1920x1080 or 16:9.',
  inputId: 'aspect-input',
  inputLabel: 'Size or ratio',
  singleLine: true,
  runLabel: 'Calculate',
  outputRows: 5,
  modes: [
    {
      id: 'calculate',
      label: 'Calculate',
      example: '1920x1080',
      placeholder: 'For example: 1920x1080 or 16:9',
      success: 'Aspect ratio calculated.',
      action: calculateAspect,
    },
  ],
});
