/** Look up common MIME types by file extension or MIME string. */

export interface MimeInfo {
  extensions: string[];
  mime: string;
  kind: string;
  description: string;
}

const MIME_TYPES: MimeInfo[] = [
  { extensions: ['json'], mime: 'application/json', kind: 'Data', description: 'JSON data' },
  { extensions: ['jsonl', 'ndjson'], mime: 'application/x-ndjson', kind: 'Data', description: 'Newline-delimited JSON' },
  { extensions: ['csv'], mime: 'text/csv', kind: 'Data', description: 'Comma-separated values' },
  { extensions: ['tsv'], mime: 'text/tab-separated-values', kind: 'Data', description: 'Tab-separated values' },
  { extensions: ['xml'], mime: 'application/xml', kind: 'Data', description: 'XML document' },
  { extensions: ['yaml', 'yml'], mime: 'application/yaml', kind: 'Data', description: 'YAML document' },
  { extensions: ['sql'], mime: 'application/sql', kind: 'Data', description: 'SQL statements' },
  { extensions: ['txt', 'text', 'log'], mime: 'text/plain', kind: 'Text', description: 'Plain text' },
  { extensions: ['md', 'markdown'], mime: 'text/markdown', kind: 'Text', description: 'Markdown document' },
  { extensions: ['html', 'htm'], mime: 'text/html', kind: 'Web', description: 'HTML document' },
  { extensions: ['css'], mime: 'text/css', kind: 'Web', description: 'CSS stylesheet' },
  { extensions: ['js', 'mjs', 'cjs'], mime: 'text/javascript', kind: 'Web', description: 'JavaScript source or module' },
  { extensions: ['ts'], mime: 'text/typescript', kind: 'Web', description: 'TypeScript source' },
  { extensions: ['wasm'], mime: 'application/wasm', kind: 'Web', description: 'WebAssembly binary' },
  { extensions: ['graphql', 'gql'], mime: 'application/graphql', kind: 'Web', description: 'GraphQL query' },
  { extensions: ['form'], mime: 'application/x-www-form-urlencoded', kind: 'Web', description: 'HTML form data' },
  { extensions: ['multipart'], mime: 'multipart/form-data', kind: 'Web', description: 'Form data with files' },
  { extensions: ['pdf'], mime: 'application/pdf', kind: 'Document', description: 'PDF document' },
  { extensions: ['doc'], mime: 'application/msword', kind: 'Document', description: 'Word document (legacy)' },
  {
    extensions: ['docx'],
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    kind: 'Document',
    description: 'Word document',
  },
  { extensions: ['xls'], mime: 'application/vnd.ms-excel', kind: 'Document', description: 'Excel spreadsheet (legacy)' },
  {
    extensions: ['xlsx'],
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    kind: 'Document',
    description: 'Excel spreadsheet',
  },
  { extensions: ['ppt'], mime: 'application/vnd.ms-powerpoint', kind: 'Document', description: 'PowerPoint presentation (legacy)' },
  {
    extensions: ['pptx'],
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    kind: 'Document',
    description: 'PowerPoint presentation',
  },
  { extensions: ['epub'], mime: 'application/epub+zip', kind: 'Document', description: 'EPUB book' },
  { extensions: ['zip'], mime: 'application/zip', kind: 'Archive', description: 'ZIP archive' },
  { extensions: ['tar'], mime: 'application/x-tar', kind: 'Archive', description: 'TAR archive' },
  { extensions: ['gz'], mime: 'application/gzip', kind: 'Archive', description: 'Gzip archive' },
  { extensions: ['7z'], mime: 'application/x-7z-compressed', kind: 'Archive', description: '7-Zip archive' },
  { extensions: ['rar'], mime: 'application/vnd.rar', kind: 'Archive', description: 'RAR archive' },
  { extensions: ['png'], mime: 'image/png', kind: 'Image', description: 'PNG image' },
  { extensions: ['jpg', 'jpeg'], mime: 'image/jpeg', kind: 'Image', description: 'JPEG image' },
  { extensions: ['gif'], mime: 'image/gif', kind: 'Image', description: 'GIF image' },
  { extensions: ['webp'], mime: 'image/webp', kind: 'Image', description: 'WebP image' },
  { extensions: ['svg'], mime: 'image/svg+xml', kind: 'Image', description: 'SVG image' },
  { extensions: ['ico'], mime: 'image/x-icon', kind: 'Image', description: 'Icon file' },
  { extensions: ['avif'], mime: 'image/avif', kind: 'Image', description: 'AVIF image' },
  { extensions: ['bmp'], mime: 'image/bmp', kind: 'Image', description: 'Bitmap image' },
  { extensions: ['tif', 'tiff'], mime: 'image/tiff', kind: 'Image', description: 'TIFF image' },
  { extensions: ['mp3'], mime: 'audio/mpeg', kind: 'Audio', description: 'MP3 audio' },
  { extensions: ['wav'], mime: 'audio/wav', kind: 'Audio', description: 'WAV audio' },
  { extensions: ['ogg'], mime: 'audio/ogg', kind: 'Audio', description: 'Ogg audio' },
  { extensions: ['flac'], mime: 'audio/flac', kind: 'Audio', description: 'FLAC audio' },
  { extensions: ['mp4'], mime: 'video/mp4', kind: 'Video', description: 'MP4 video' },
  { extensions: ['webm'], mime: 'video/webm', kind: 'Video', description: 'WebM video' },
  { extensions: ['mov'], mime: 'video/quicktime', kind: 'Video', description: 'QuickTime video' },
  { extensions: ['avi'], mime: 'video/x-msvideo', kind: 'Video', description: 'AVI video' },
  { extensions: ['mkv'], mime: 'video/x-matroska', kind: 'Video', description: 'Matroska video' },
  { extensions: ['woff'], mime: 'font/woff', kind: 'Font', description: 'WOFF font' },
  { extensions: ['woff2'], mime: 'font/woff2', kind: 'Font', description: 'WOFF2 font' },
  { extensions: ['ttf'], mime: 'font/ttf', kind: 'Font', description: 'TrueType font' },
  { extensions: ['otf'], mime: 'font/otf', kind: 'Font', description: 'OpenType font' },
  { extensions: ['pem'], mime: 'application/x-pem-file', kind: 'Security', description: 'PEM certificate or key' },
  { extensions: ['crt', 'cer'], mime: 'application/x-x509-ca-cert', kind: 'Security', description: 'X.509 certificate' },
  { extensions: ['ics'], mime: 'text/calendar', kind: 'Time', description: 'iCalendar event data' },
  { extensions: ['vcf'], mime: 'text/vcard', kind: 'Contacts', description: 'vCard contact' },
  { extensions: ['bin', 'dat', 'exe'], mime: 'application/octet-stream', kind: 'Binary', description: 'Generic binary data' },
];

/** All supported MIME entries. */
export function listMimeTypes(): MimeInfo[] {
  return [...MIME_TYPES];
}

/** Find a MIME entry from an extension, file name, MIME type or Content-Type value. */
export function lookupMime(input: string): MimeInfo {
  const raw = input.trim();
  if (raw === '') throw new Error('Enter a file extension or MIME type, for example: json or application/json.');
  const base = (raw.split(';')[0] ?? raw).trim().toLowerCase();
  if (base.includes('/')) {
    const found = MIME_TYPES.find((entry) => entry.mime === base);
    if (found) return found;
  }
  const fileName = base.split(/[\\/]/).pop() ?? base;
  const clean = fileName.replace(/^\.+/, '');
  const extension = clean.includes('.') ? clean.slice(clean.lastIndexOf('.') + 1) : clean;
  const found = MIME_TYPES.find((entry) => entry.extensions.includes(extension));
  if (!found) {
    throw new Error(`No MIME type found for "${raw}". Try "dtb mime --list" to see supported values.`);
  }
  return found;
}

/** Format one MIME entry as readable lines. */
export function formatMimeInfo(info: MimeInfo): string {
  return [
    `Extension: ${info.extensions.map((extension) => `.${extension}`).join(', ')}`,
    `MIME type: ${info.mime}`,
    `Kind: ${info.kind}`,
    `Use: ${info.description}`,
  ].join('\n');
}

/** Format every supported MIME entry as a compact list. */
export function formatMimeList(): string {
  return MIME_TYPES.map((info) => `${info.extensions.map((extension) => `.${extension}`).join(', ')} — ${info.mime} — ${info.description}`).join(
    '\n',
  );
}
