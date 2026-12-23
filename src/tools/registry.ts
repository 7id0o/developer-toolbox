import type { ComponentType } from 'react';
import type { ToolProps } from './types';
import { JsonTool } from './JsonTool';
import { Base64Tool } from './Base64Tool';
import { UrlTool } from './UrlTool';
import { TimestampTool } from './TimestampTool';
import { UuidTool } from './UuidTool';
import { TextTool } from './TextTool';
import { HashTool } from './HashTool';
import { PasswordTool } from './PasswordTool';
import { ColorTool } from './ColorTool';
import { DiffTool } from './DiffTool';
import {
  AspectTool,
  Base32Tool,
  Base64UrlTool,
  BaseTool,
  BasicAuthTool,
  BinaryTool,
  BytesTool,
  CaseTool,
  ChmodTool,
  CronTool,
  DateInfoTool,
  DotenvTool,
  HexTool,
  HtmlTool,
  HttpStatusTool,
  JsonCsvTool,
  JsonStringTool,
  LoremTool,
  MarkdownTool,
  MimeTool,
  RomanTool,
  SlugTool,
  SubnetTool,
  UnicodeTool,
  UrlParseTool,
  WhitespaceTool,
} from './transformConfigs';
import { JwtTool } from './JwtTool';
import { HmacTool } from './HmacTool';
import { DurationTool } from './DurationTool';
import { ContrastTool } from './ContrastTool';
import { RandomTool } from './RandomTool';

export type CategoryId = 'data' | 'encoding' | 'web' | 'text' | 'time' | 'math' | 'security' | 'design';

export interface Category {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: Category[] = [
  { id: 'data', label: 'Data' },
  { id: 'encoding', label: 'Encoding' },
  { id: 'web', label: 'Web' },
  { id: 'text', label: 'Text' },
  { id: 'time', label: 'Time & IDs' },
  { id: 'math', label: 'Numbers' },
  { id: 'security', label: 'Security' },
  { id: 'design', label: 'Design' },
];

export interface ToolMeta {
  id: string;
  name: string;
  glyph: string;
  description: string;
  category: CategoryId;
  keywords: string[];
  component: ComponentType<ToolProps>;
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'json',
    name: 'JSON Formatter',
    glyph: '{ }',
    description: 'Format, minify and validate JSON with clear syntax errors.',
    category: 'data',
    keywords: ['json', 'format', 'minify', 'validate', 'pretty', 'parse'],
    component: JsonTool,
  },
  {
    id: 'jsoncsv',
    name: 'JSON / CSV Converter',
    glyph: 'CSV',
    description: 'Convert a JSON array of objects to CSV, or CSV with a header row to JSON.',
    category: 'data',
    keywords: ['json', 'csv', 'convert', 'table', 'rows', 'columns', 'spreadsheet'],
    component: JsonCsvTool,
  },
  {
    id: 'jsonstring',
    name: 'JSON String Escape / Unescape',
    glyph: '"',
    description: 'Escape text as a quoted JSON string literal, or decode a JSON string back to text.',
    category: 'data',
    keywords: ['json', 'string', 'escape', 'unescape', 'quote', 'literal', 'serialize'],
    component: JsonStringTool,
  },
  {
    id: 'base64',
    name: 'Base64 Converter',
    glyph: 'B64',
    description: 'Encode text to Base64 and decode it back. Unicode safe.',
    category: 'encoding',
    keywords: ['base64', 'encode', 'decode', 'unicode', 'text'],
    component: Base64Tool,
  },
  {
    id: 'base64url',
    name: 'Base64URL Converter',
    glyph: 'B64U',
    description: 'Encode and decode URL-safe Base64 without padding. Unicode safe.',
    category: 'encoding',
    keywords: ['base64url', 'base64', 'url safe', 'encode', 'decode', 'jwt', 'token'],
    component: Base64UrlTool,
  },
  {
    id: 'url',
    name: 'URL Encoder / Decoder',
    glyph: '%',
    description: 'Encode and decode URL components, including percent sequences.',
    category: 'encoding',
    keywords: ['url', 'uri', 'percent', 'encode', 'decode', 'query'],
    component: UrlTool,
  },
  {
    id: 'hex',
    name: 'Hex Encoder / Decoder',
    glyph: '0x',
    description: 'Encode UTF-8 text to hexadecimal and decode hex back to text.',
    category: 'encoding',
    keywords: ['hex', 'hexadecimal', 'encode', 'decode', 'bytes', 'utf-8'],
    component: HexTool,
  },
  {
    id: 'binary',
    name: 'Binary Encoder / Decoder',
    glyph: '01',
    description: 'Encode UTF-8 text to 8-bit binary and decode binary back to text.',
    category: 'encoding',
    keywords: ['binary', 'bits', 'encode', 'decode', 'bytes', 'utf-8'],
    component: BinaryTool,
  },
  {
    id: 'unicode',
    name: 'Unicode Escape / Unescape',
    glyph: '\\u',
    description: 'Escape non-ASCII characters as \\uXXXX or \\u{...}, or decode escapes back to text.',
    category: 'encoding',
    keywords: ['unicode', 'escape', 'unescape', 'codepoint', 'emoji', 'text'],
    component: UnicodeTool,
  },
  {
    id: 'html',
    name: 'HTML Entity Encoder / Decoder',
    glyph: '</>',
    description: 'Escape HTML-sensitive characters and decode named or numeric entities.',
    category: 'encoding',
    keywords: ['html', 'entity', 'entities', 'escape', 'unescape', 'encode', 'decode'],
    component: HtmlTool,
  },
  {
    id: 'base32',
    name: 'Base32 Encoder / Decoder',
    glyph: 'B32',
    description: 'Encode UTF-8 text to RFC 4648 Base32 and decode Base32 back to text.',
    category: 'encoding',
    keywords: ['base32', 'encode', 'decode', 'rfc 4648', 'text', 'totp', 'secret'],
    component: Base32Tool,
  },
  {
    id: 'urlparse',
    name: 'URL Parser',
    glyph: 'URL',
    description: 'Break a URL into protocol, host, port, path, query parameters and fragment.',
    category: 'web',
    keywords: ['url', 'parse', 'query', 'params', 'query string', 'host', 'path'],
    component: UrlParseTool,
  },
  {
    id: 'httpstatus',
    name: 'HTTP Status Lookup',
    glyph: 'HTTP',
    description: 'Look up what an HTTP status code means and which category it belongs to.',
    category: 'web',
    keywords: ['http', 'status', 'code', '404', '500', 'response', 'lookup'],
    component: HttpStatusTool,
  },
  {
    id: 'dotenv',
    name: '.env Converter',
    glyph: '.env',
    description: 'Convert .env files to JSON, JSON objects to .env, or .env files to shell export lines.',
    category: 'web',
    keywords: ['env', 'dotenv', 'environment', 'json', 'shell', 'export', 'config'],
    component: DotenvTool,
  },
  {
    id: 'chmod',
    name: 'Chmod Calculator',
    glyph: 'rwx',
    description: 'Convert between octal permissions such as 755 and symbolic modes such as rwxr-xr-x.',
    category: 'web',
    keywords: ['chmod', 'permissions', 'unix', 'linux', 'octal', 'symbolic', 'file mode'],
    component: ChmodTool,
  },
  {
    id: 'mime',
    name: 'MIME Type Lookup',
    glyph: 'MIME',
    description: 'Find the MIME type for a file extension or the file extensions for a MIME type.',
    category: 'web',
    keywords: ['mime', 'content type', 'media type', 'extension', 'file type', 'lookup', 'header'],
    component: MimeTool,
  },
  {
    id: 'text',
    name: 'Text Utilities',
    glyph: 'Aa',
    description: 'Count, change case, remove duplicate lines, sort lines and trim.',
    category: 'text',
    keywords: ['text', 'count', 'words', 'characters', 'uppercase', 'lowercase', 'sort', 'dedupe', 'trim'],
    component: TextTool,
  },
  {
    id: 'case',
    name: 'Case Converter',
    glyph: 'cC',
    description: 'Change text between camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE, Title Case and Sentence case.',
    category: 'text',
    keywords: ['case', 'camelcase', 'snake case', 'kebab case', 'pascalcase', 'constant case', 'title case', 'sentence case', 'convert'],
    component: CaseTool,
  },
  {
    id: 'slug',
    name: 'Slug Generator',
    glyph: 'a-b',
    description: 'Turn a title into a lowercase, URL-friendly slug. Accents are removed.',
    category: 'text',
    keywords: ['slug', 'url', 'seo', 'title', 'permalink', 'friendly'],
    component: SlugTool,
  },
  {
    id: 'whitespace',
    name: 'Whitespace Cleaner',
    glyph: '␣',
    description: 'Collapse extra spaces, trim each line, remove blank lines or strip all whitespace.',
    category: 'text',
    keywords: ['whitespace', 'spaces', 'trim', 'blank lines', 'clean', 'tabs'],
    component: WhitespaceTool,
  },
  {
    id: 'lorem',
    name: 'Lorem Ipsum Generator',
    glyph: '¶',
    description: 'Generate placeholder paragraphs, sentences or words from the classic Lorem ipsum text.',
    category: 'text',
    keywords: ['lorem', 'ipsum', 'placeholder', 'dummy text', 'filler', 'generate'],
    component: LoremTool,
  },
  {
    id: 'diff',
    name: 'Text Diff',
    glyph: '+/-',
    description: 'Compare two texts and highlight added and removed lines.',
    category: 'text',
    keywords: ['diff', 'compare', 'text', 'changes', 'lines'],
    component: DiffTool,
  },
  {
    id: 'markdown',
    name: 'Markdown to HTML',
    glyph: 'MD',
    description: 'Convert Markdown headings, lists, links, quotes, code and emphasis to safe HTML.',
    category: 'text',
    keywords: ['markdown', 'md', 'html', 'convert', 'preview', 'docs', 'readme'],
    component: MarkdownTool,
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    glyph: 'TS',
    description: 'Convert Unix timestamps to dates and dates to timestamps.',
    category: 'time',
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'seconds', 'milliseconds', 'utc'],
    component: TimestampTool,
  },
  {
    id: 'uuid',
    name: 'UUID Generator',
    glyph: 'ID',
    description: 'Generate one or many UUID v4 values and copy them.',
    category: 'time',
    keywords: ['uuid', 'guid', 'v4', 'random', 'id', 'generate'],
    component: UuidTool,
  },
  {
    id: 'duration',
    name: 'Date Duration Calculator',
    glyph: 'Δd',
    description: 'Find the exact days, hours, minutes and seconds between two dates, plus an ISO 8601 duration.',
    category: 'time',
    keywords: ['duration', 'date', 'difference', 'between', 'days', 'hours', 'elapsed', 'iso 8601'],
    component: DurationTool,
  },
  {
    id: 'cron',
    name: 'Cron Expression Explainer',
    glyph: 'cron',
    description: 'Explain a five-field cron expression and list its next runs in your local time zone.',
    category: 'time',
    keywords: ['cron', 'crontab', 'schedule', 'expression', 'next run', 'explain'],
    component: CronTool,
  },
  {
    id: 'dateinfo',
    name: 'Date Info & Week Number',
    glyph: 'WK',
    description: 'Show the weekday, ISO week number, day of year, quarter and leap year for a date.',
    category: 'time',
    keywords: ['date', 'week', 'iso week', 'day of year', 'quarter', 'leap year', 'calendar', 'weekday'],
    component: DateInfoTool,
  },
  {
    id: 'base',
    name: 'Number Base Converter',
    glyph: '2-16',
    description: 'Convert integers between binary, octal, decimal and hexadecimal, including values above 2^53.',
    category: 'math',
    keywords: ['base', 'binary', 'octal', 'decimal', 'hex', 'hexadecimal', 'radix', 'number', 'convert'],
    component: BaseTool,
  },
  {
    id: 'bytes',
    name: 'Byte Size Converter',
    glyph: '1KB',
    description: 'Convert byte sizes between decimal (KB, MB, GB) and binary (KiB, MiB, GiB) units.',
    category: 'math',
    keywords: ['bytes', 'size', 'kb', 'mb', 'gb', 'kib', 'mib', 'gib', 'convert', 'storage'],
    component: BytesTool,
  },
  {
    id: 'subnet',
    name: 'IPv4 Subnet Calculator',
    glyph: 'IP',
    description: 'Calculate the network, broadcast, netmask and host range for an IPv4 CIDR value.',
    category: 'math',
    keywords: ['ip', 'ipv4', 'subnet', 'cidr', 'netmask', 'network', 'broadcast', 'calculator'],
    component: SubnetTool,
  },
  {
    id: 'roman',
    name: 'Roman Numeral Converter',
    glyph: 'IV',
    description: 'Convert numbers from 1 to 3999 to Roman numerals and Roman numerals back to numbers.',
    category: 'math',
    keywords: ['roman', 'numeral', 'number', 'convert', 'latin', 'iv'],
    component: RomanTool,
  },
  {
    id: 'hash',
    name: 'Hash Generator',
    glyph: '#',
    description: 'Create SHA-256 and SHA-512 hashes with the Web Crypto API.',
    category: 'security',
    keywords: ['hash', 'sha256', 'sha512', 'checksum', 'digest', 'crypto'],
    component: HashTool,
  },
  {
    id: 'hmac',
    name: 'HMAC Generator',
    glyph: 'Hmac',
    description: 'Create HMAC signatures with SHA-256 or SHA-512. The secret key stays on your device.',
    category: 'security',
    keywords: ['hmac', 'signature', 'sign', 'sha256', 'sha512', 'secret', 'webhook', 'crypto'],
    component: HmacTool,
  },
  {
    id: 'password',
    name: 'Password Generator',
    glyph: '***',
    description: 'Create strong random passwords. Never stored or sent.',
    category: 'security',
    keywords: ['password', 'passphrase', 'random', 'secure', 'generator'],
    component: PasswordTool,
  },
  {
    id: 'random',
    name: 'Random String Generator',
    glyph: 'rnd',
    description: 'Generate random strings for tokens, IDs and test data with a secure random source.',
    category: 'security',
    keywords: ['random', 'string', 'token', 'generator', 'secure', 'test data'],
    component: RandomTool,
  },
  {
    id: 'jwt',
    name: 'JWT Decoder',
    glyph: 'JWT',
    description: 'Decode JWT header and payload claims and show expiry. Does not verify signatures.',
    category: 'security',
    keywords: ['jwt', 'json web token', 'decode', 'token', 'claims', 'auth', 'exp'],
    component: JwtTool,
  },
  {
    id: 'basicauth',
    name: 'Basic Auth Generator',
    glyph: 'AUTH',
    description: 'Create an HTTP Basic Authorization header from username:password, or decode one back to credentials.',
    category: 'security',
    keywords: ['basic', 'auth', 'authorization', 'header', 'base64', 'username', 'password', 'http'],
    component: BasicAuthTool,
  },
  {
    id: 'color',
    name: 'Color Converter',
    glyph: 'RGB',
    description: 'Convert HEX, RGB and HSL values with a live preview.',
    category: 'design',
    keywords: ['color', 'colour', 'hex', 'rgb', 'hsl', 'picker', 'convert'],
    component: ColorTool,
  },
  {
    id: 'contrast',
    name: 'Color Contrast Checker',
    glyph: 'aA',
    description: 'Check the WCAG contrast ratio of text and background colors, with AA and AAA results.',
    category: 'design',
    keywords: ['contrast', 'wcag', 'accessibility', 'a11y', 'color', 'colour', 'ratio', 'readability'],
    component: ContrastTool,
  },
  {
    id: 'aspect',
    name: 'Aspect Ratio Calculator',
    glyph: '16:9',
    description: 'Find the simplified ratio, decimal value and orientation from a size or ratio such as 1920x1080 or 16:9.',
    category: 'design',
    keywords: ['aspect', 'ratio', 'size', 'resolution', 'screen', 'image', 'video', 'calculator'],
    component: AspectTool,
  },
];

export function getTool(id: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}
