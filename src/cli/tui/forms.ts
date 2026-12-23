/** Form definitions for the interactive terminal UI. Each spec builds normal CLI arguments. */

export interface ToolValues {
  fields: Record<string, string>;
  choices: Record<string, string>;
  flags: Record<string, boolean>;
}

export interface FieldSpec {
  id: string;
  label: string;
  multiline?: boolean;
  secret?: boolean;
  placeholder?: string;
  defaultValue?: string;
  when?: (values: ToolValues) => boolean;
}

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface ChoiceSpec {
  id: string;
  label: string;
  options: ChoiceOption[];
  defaultValue: string;
  when?: (values: ToolValues) => boolean;
}

export interface FlagSpec {
  id: string;
  label: string;
  defaultValue: boolean;
  when?: (values: ToolValues) => boolean;
}

export interface ExtraButton {
  id: string;
  label: string;
  argv: string[];
}

export interface RunRequest {
  argv: string[];
  stdin?: string;
}

export interface ExamplePatch {
  fields?: Record<string, string>;
  choices?: Record<string, string>;
  flags?: Record<string, boolean>;
}

export interface ToolSpec {
  id: string;
  fields: FieldSpec[];
  choices?: ChoiceSpec[];
  flags?: FlagSpec[];
  extras?: ExtraButton[];
  run: (values: ToolValues) => RunRequest;
  example?: (current: ToolValues) => ExamplePatch;
}

const JWT_EXAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDAwMDAwMDAwfQ.c2ln';

function codecSpec(id: string, options: Array<{ value: string; label: string; exampleInput: string }>, defaultMode: string): ToolSpec {
  return {
    id,
    choices: [
      {
        id: 'mode',
        label: 'Mode',
        defaultValue: defaultMode,
        options: options.map(({ value, label }) => ({ value, label })),
      },
    ],
    fields: [{ id: 'input', label: 'Input', multiline: true, placeholder: 'Type or paste text, or use Example' }],
    run: (values) => ({ argv: [id, values.choices.mode ?? defaultMode], stdin: values.fields.input ?? '' }),
    example: (current) => {
      const wanted = current.choices.mode;
      const option = options.find((item) => item.value === wanted) ?? options.find((item) => item.value === defaultMode) ?? options[0];
      return {
        choices: { mode: option ? option.value : defaultMode },
        fields: { input: option ? option.exampleInput : '' },
      };
    },
  };
}

function stdinOnly(id: string, label: string, placeholder: string, example: string, options: Partial<FieldSpec> = {}): ToolSpec {
  return {
    id,
    fields: [{ id: 'input', label, placeholder, ...options }],
    run: (values) => ({ argv: [id], stdin: values.fields.input ?? '' }),
    example: () => ({ fields: { input: example } }),
  };
}

const SPECS: ToolSpec[] = [
  {
    id: 'json',
    choices: [
      {
        id: 'mode',
        label: 'Mode',
        defaultValue: 'format',
        options: [
          { value: 'format', label: 'Format' },
          { value: 'minify', label: 'Minify' },
        ],
      },
    ],
    fields: [
      { id: 'indent', label: 'Indent (0-10)', defaultValue: '2', placeholder: '2', when: (values) => values.choices.mode !== 'minify' },
      { id: 'input', label: 'JSON input', multiline: true, placeholder: 'Paste JSON here' },
    ],
    run: (values) => {
      const mode = values.choices.mode === 'minify' ? 'minify' : 'format';
      const indent = (values.fields.indent ?? '').trim() || '2';
      return {
        argv: ['json', mode, ...(mode === 'format' ? ['--indent', indent] : [])],
        stdin: values.fields.input ?? '',
      };
    },
    example: (current) => ({
      choices: { mode: current.choices.mode === 'minify' ? 'minify' : 'format' },
      fields: {
        indent: '2',
        input: '{\n  "name": "dtb",\n  "tools": 41,\n  "active": true\n}',
      },
    }),
  },
  codecSpec(
    'jsoncsv',
    [
      { value: 'to-csv', label: 'JSON to CSV', exampleInput: '[{"name":"Ada","lang":"C"},{"name":"Linus","lang":"C"}]' },
      { value: 'to-json', label: 'CSV to JSON', exampleInput: 'name,lang\nAda,C\nLinus,"C, creator"' },
    ],
    'to-csv',
  ),
  codecSpec(
    'jsonstring',
    [
      { value: 'escape', label: 'Escape', exampleInput: 'Hello "world"!\nLine 2' },
      { value: 'unescape', label: 'Unescape', exampleInput: '"Hello \\"world\\"!\\nLine 2"' },
    ],
    'escape',
  ),
  codecSpec(
    'base64',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'Hello, 世界' },
      { value: 'decode', label: 'Decode', exampleInput: 'SGVsbG8sIOS4lueVjA==' },
    ],
    'encode',
  ),
  codecSpec(
    'base64url',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'Hello, 世界' },
      { value: 'decode', label: 'Decode', exampleInput: 'SGVsbG8sIOS4lueVjA' },
    ],
    'encode',
  ),
  codecSpec(
    'url',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'a b&c=日本語' },
      { value: 'decode', label: 'Decode', exampleInput: 'a%20b%26c%3D%E6%97%A5%E6%9C%AC%E8%AA%9E' },
    ],
    'encode',
  ),
  codecSpec(
    'hex',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'Hello' },
      { value: 'decode', label: 'Decode', exampleInput: '48656c6c6f' },
    ],
    'encode',
  ),
  codecSpec(
    'binary',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'Hi' },
      { value: 'decode', label: 'Decode', exampleInput: '01001000 01101001' },
    ],
    'encode',
  ),
  codecSpec(
    'unicode',
    [
      { value: 'escape', label: 'Escape', exampleInput: 'café 🚀' },
      { value: 'unescape', label: 'Unescape', exampleInput: 'caf\\u00E9 \\u{1F680}' },
    ],
    'escape',
  ),
  codecSpec(
    'html',
    [
      { value: 'escape', label: 'Escape', exampleInput: '<a href="x">A & B</a>' },
      { value: 'unescape', label: 'Unescape', exampleInput: '&lt;a href=&quot;x&quot;&gt;A &amp; B&lt;/a&gt;' },
    ],
    'escape',
  ),
  codecSpec(
    'base32',
    [
      { value: 'encode', label: 'Encode', exampleInput: 'Hello' },
      { value: 'decode', label: 'Decode', exampleInput: 'MZXW6YTBOI======' },
    ],
    'encode',
  ),
  stdinOnly('urlparse', 'URL', 'https://example.com:3000/path?x=1#top', 'https://example.com:8080/search?q=hello+world&page=2#results'),
  {
    id: 'httpstatus',
    fields: [{ id: 'input', label: 'Status code', placeholder: '404' }],
    extras: [{ id: 'list', label: 'List all codes', argv: ['httpstatus', '--list'] }],
    run: (values) => ({ argv: ['httpstatus'], stdin: (values.fields.input ?? '').trim() }),
    example: () => ({ fields: { input: '404' } }),
  },
  codecSpec(
    'dotenv',
    [
      { value: 'to-json', label: 'To JSON', exampleInput: 'APP_NAME=toolbox\nexport PORT=3000\nGREETING="hello world"' },
      { value: 'to-env', label: 'To .env', exampleInput: '{"APP_NAME":"toolbox","PORT":3000,"DEBUG":false}' },
      { value: 'to-shell', label: 'To shell', exampleInput: 'APP_NAME=toolbox\nexport PORT=3000\nGREETING="hello world"' },
    ],
    'to-json',
  ),
  stdinOnly('chmod', 'Mode', '755 or rwxr-xr-x', '755'),
  {
    id: 'mime',
    fields: [{ id: 'input', label: 'Extension or MIME type', placeholder: 'json or application/json' }],
    extras: [{ id: 'list', label: 'List all types', argv: ['mime', '--list'] }],
    run: (values) => ({ argv: ['mime'], stdin: (values.fields.input ?? '').trim() }),
    example: () => ({ fields: { input: 'json' } }),
  },
  {
    id: 'text',
    choices: [
      {
        id: 'op',
        label: 'Operation',
        defaultValue: 'stats',
        options: [
          { value: 'stats', label: 'Stats' },
          { value: 'upper', label: 'Uppercase' },
          { value: 'lower', label: 'Lowercase' },
          { value: 'dedupe', label: 'Remove duplicates' },
          { value: 'sort', label: 'Sort lines' },
          { value: 'trim', label: 'Trim lines' },
        ],
      },
    ],
    flags: [{ id: 'desc', label: 'Sort Z-A', defaultValue: false, when: (values) => values.choices.op === 'sort' }],
    fields: [{ id: 'input', label: 'Input text', multiline: true, placeholder: 'Type or paste text' }],
    run: (values) => {
      const op = values.choices.op ?? 'stats';
      return {
        argv: ['text', op, ...(op === 'sort' && values.flags.desc === true ? ['--desc'] : [])],
        stdin: values.fields.input ?? '',
      };
    },
    example: (current) => ({
      choices: { op: current.choices.op ?? 'stats' },
      flags: { desc: false },
      fields: { input: 'banana\nApple\nbanana\n  date  ' },
    }),
  },
  {
    id: 'case',
    choices: [
      {
        id: 'op',
        label: 'Case',
        defaultValue: 'camel',
        options: [
          { value: 'camel', label: 'camelCase' },
          { value: 'snake', label: 'snake_case' },
          { value: 'kebab', label: 'kebab-case' },
          { value: 'pascal', label: 'PascalCase' },
          { value: 'constant', label: 'CONSTANT_CASE' },
          { value: 'title', label: 'Title Case' },
          { value: 'sentence', label: 'Sentence case' },
        ],
      },
    ],
    fields: [{ id: 'input', label: 'Input text', placeholder: 'hello World_test-value 2' }],
    run: (values) => ({ argv: ['case', values.choices.op ?? 'camel'], stdin: values.fields.input ?? '' }),
    example: (current) => ({
      choices: { op: current.choices.op ?? 'camel' },
      fields: { input: 'hello World_test-value 2' },
    }),
  },
  {
    id: 'slug',
    fields: [{ id: 'input', label: 'Title or text', placeholder: 'Hello, World! Café & Tea' }],
    run: (values) => ({ argv: ['slug'], stdin: values.fields.input ?? '' }),
    example: () => ({ fields: { input: 'Hello, World! Café & Tea' } }),
  },
  {
    id: 'whitespace',
    choices: [
      {
        id: 'op',
        label: 'Mode',
        defaultValue: 'collapse',
        options: [
          { value: 'collapse', label: 'Collapse spaces' },
          { value: 'trim', label: 'Trim lines' },
          { value: 'blank', label: 'Drop blank lines' },
          { value: 'all', label: 'Strip all whitespace' },
        ],
      },
    ],
    fields: [{ id: 'input', label: 'Input text', multiline: true, placeholder: 'Type or paste text with extra spaces' }],
    run: (values) => ({ argv: ['whitespace', values.choices.op ?? 'collapse'], stdin: values.fields.input ?? '' }),
    example: (current) => ({
      choices: { op: current.choices.op ?? 'collapse' },
      fields: { input: '  a   b  \n\n  c  ' },
    }),
  },
  {
    id: 'lorem',
    choices: [
      {
        id: 'unit',
        label: 'Unit',
        defaultValue: 'paragraphs',
        options: [
          { value: 'paragraphs', label: 'Paragraphs' },
          { value: 'sentences', label: 'Sentences' },
          { value: 'words', label: 'Words' },
        ],
      },
    ],
    fields: [{ id: 'count', label: 'Count', defaultValue: '1', placeholder: '1-20 / 1-50 / 1-200' }],
    run: (values) => {
      const unit = values.choices.unit ?? 'paragraphs';
      const count = (values.fields.count ?? '').trim() || '1';
      return { argv: ['lorem', `--${unit}`, count] };
    },
    example: (current) => ({
      choices: { unit: current.choices.unit ?? 'paragraphs' },
      fields: { count: '2' },
    }),
  },
  {
    id: 'diff',
    fields: [
      { id: 'a', label: 'Original text', multiline: true, placeholder: 'First version' },
      { id: 'b', label: 'Changed text', multiline: true, placeholder: 'Second version' },
    ],
    run: (values) => ({ argv: ['diff', '--a', values.fields.a ?? '', '--b', values.fields.b ?? ''] }),
    example: () => ({ fields: { a: 'one\ntwo\nthree', b: 'one\nTWO\nthree\nfour' } }),
  },
  {
    id: 'markdown',
    fields: [
      { id: 'input', label: 'Markdown', multiline: true, placeholder: '# Title\n\nText with **bold** and *italic*.' },
    ],
    run: (values) => ({ argv: ['markdown'], stdin: values.fields.input ?? '' }),
    example: () => ({
      fields: {
        input: '# Hello\n\nThis is **bold** and *italic* with `code`.\n\n- one\n- two\n\n> A quote',
      },
    }),
  },
  stdinOnly('timestamp', 'Timestamp or date', '1700000000 or 2024-01-31T12:00:00Z', '1700000000'),
  {
    id: 'uuid',
    fields: [{ id: 'count', label: 'Count (1-100)', defaultValue: '1', placeholder: '1' }],
    run: (values) => ({ argv: ['uuid', '--count', (values.fields.count ?? '').trim() || '1'] }),
    example: () => ({ fields: { count: '3' } }),
  },
  {
    id: 'duration',
    fields: [
      { id: 'start', label: 'Start date', placeholder: '2024-01-01T00:00:00Z' },
      { id: 'end', label: 'End date', placeholder: '2024-01-31T12:00:00Z' },
    ],
    run: (values) => ({ argv: ['duration', (values.fields.start ?? '').trim(), (values.fields.end ?? '').trim()] }),
    example: () => ({ fields: { start: '2024-01-01T00:00:00Z', end: '2024-01-04T05:06:07Z' } }),
  },
  {
    id: 'cron',
    fields: [
      { id: 'expression', label: 'Cron expression', placeholder: '*/15 9-17 * * 1-5' },
      { id: 'count', label: 'Next runs', defaultValue: '5', placeholder: '1-100' },
    ],
    run: (values) => ({
      argv: ['cron', '--count', (values.fields.count ?? '').trim() || '5'],
      stdin: values.fields.expression ?? '',
    }),
    example: () => ({ fields: { expression: '*/15 9-17 * * 1-5', count: '5' } }),
  },
  stdinOnly('dateinfo', 'Date', '2024-01-31 or 2024-01-31T12:00:00Z', '2024-01-31'),
  {
    id: 'base',
    fields: [{ id: 'number', label: 'Number', placeholder: '255 or 0xff' }],
    choices: [
      {
        id: 'from',
        label: 'From',
        defaultValue: 'auto',
        options: [
          { value: 'auto', label: 'Auto' },
          { value: 'bin', label: 'Binary' },
          { value: 'oct', label: 'Octal' },
          { value: 'dec', label: 'Decimal' },
          { value: 'hex', label: 'Hex' },
        ],
      },
      {
        id: 'to',
        label: 'To',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'All' },
          { value: 'bin', label: 'Binary' },
          { value: 'oct', label: 'Octal' },
          { value: 'dec', label: 'Decimal' },
          { value: 'hex', label: 'Hex' },
        ],
      },
    ],
    run: (values) => ({
      argv: ['base', '--from', values.choices.from ?? 'auto', '--to', values.choices.to ?? 'all'],
      stdin: values.fields.number ?? '',
    }),
    example: () => ({ fields: { number: '255' }, choices: { from: 'auto', to: 'all' } }),
  },
  {
    id: 'bytes',
    fields: [{ id: 'size', label: 'Size', placeholder: '1.5 GB' }],
    choices: [
      {
        id: 'to',
        label: 'To',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'All units' },
          { value: 'B', label: 'B' },
          { value: 'KB', label: 'KB' },
          { value: 'MB', label: 'MB' },
          { value: 'GB', label: 'GB' },
          { value: 'TB', label: 'TB' },
          { value: 'KiB', label: 'KiB' },
          { value: 'MiB', label: 'MiB' },
          { value: 'GiB', label: 'GiB' },
          { value: 'TiB', label: 'TiB' },
        ],
      },
    ],
    run: (values) => {
      const to = values.choices.to ?? 'all';
      return {
        argv: ['bytes', ...(to === 'all' ? [] : ['--to', to])],
        stdin: values.fields.size ?? '',
      };
    },
    example: (current) => {
      const to = current.choices.to ?? 'all';
      return { fields: { size: '1.5 GB' }, choices: { to } };
    },
  },
  stdinOnly('subnet', 'IPv4 CIDR', '192.168.1.10/24', '192.168.1.10/24'),
  stdinOnly('roman', 'Number or Roman numeral', '1994 or MCMXCIV', '1994'),
  {
    id: 'hash',
    choices: [
      {
        id: 'algorithm',
        label: 'Algorithm',
        defaultValue: 'sha256',
        options: [
          { value: 'sha256', label: 'SHA-256' },
          { value: 'sha512', label: 'SHA-512' },
        ],
      },
    ],
    fields: [{ id: 'input', label: 'Text', multiline: true, placeholder: 'Text to hash' }],
    run: (values) => ({ argv: ['hash', values.choices.algorithm ?? 'sha256'], stdin: values.fields.input ?? '' }),
    example: (current) => ({
      choices: { algorithm: current.choices.algorithm === 'sha512' ? 'sha512' : 'sha256' },
      fields: { input: 'hello' },
    }),
  },
  {
    id: 'hmac',
    choices: [
      {
        id: 'algorithm',
        label: 'Algorithm',
        defaultValue: 'sha256',
        options: [
          { value: 'sha256', label: 'SHA-256' },
          { value: 'sha512', label: 'SHA-512' },
        ],
      },
    ],
    fields: [
      { id: 'message', label: 'Message', multiline: true, placeholder: 'Message to sign' },
      { id: 'secret', label: 'Secret key', secret: true, placeholder: 'Secret key (kept only in this form)' },
    ],
    run: (values) => ({
      argv: ['hmac', '--secret', values.fields.secret ?? '', '--algorithm', values.choices.algorithm ?? 'sha256'],
      stdin: values.fields.message ?? '',
    }),
    example: () => ({
      choices: { algorithm: 'sha256' },
      fields: { message: 'The quick brown fox jumps over the lazy dog', secret: 'key' },
    }),
  },
  {
    id: 'password',
    fields: [{ id: 'length', label: 'Length', defaultValue: '20', placeholder: '4-128' }],
    flags: [
      { id: 'lowercase', label: 'Lowercase a-z', defaultValue: true },
      { id: 'uppercase', label: 'Uppercase A-Z', defaultValue: true },
      { id: 'numbers', label: 'Numbers 0-9', defaultValue: true },
      { id: 'symbols', label: 'Symbols !@#', defaultValue: true },
    ],
    run: (values) => ({
      argv: [
        'password',
        '--length',
        (values.fields.length ?? '').trim() || '20',
        ...(values.flags.lowercase === false ? ['--no-lowercase'] : []),
        ...(values.flags.uppercase === false ? ['--no-uppercase'] : []),
        ...(values.flags.numbers === false ? ['--no-numbers'] : []),
        ...(values.flags.symbols === false ? ['--no-symbols'] : []),
      ],
    }),
    example: () => ({ fields: { length: '24' }, flags: { lowercase: true, uppercase: true, numbers: true, symbols: true } }),
  },
  {
    id: 'random',
    fields: [
      { id: 'length', label: 'Length', defaultValue: '32', placeholder: '1-256' },
      { id: 'count', label: 'Count', defaultValue: '1', placeholder: '1-100' },
    ],
    flags: [
      { id: 'lowercase', label: 'Lowercase a-z', defaultValue: true },
      { id: 'uppercase', label: 'Uppercase A-Z', defaultValue: true },
      { id: 'numbers', label: 'Numbers 0-9', defaultValue: true },
      { id: 'symbols', label: 'Symbols !@#', defaultValue: true },
    ],
    run: (values) => ({
      argv: [
        'random',
        '--length',
        (values.fields.length ?? '').trim() || '32',
        '--count',
        (values.fields.count ?? '').trim() || '1',
        ...(values.flags.lowercase === false ? ['--no-lowercase'] : []),
        ...(values.flags.uppercase === false ? ['--no-uppercase'] : []),
        ...(values.flags.numbers === false ? ['--no-numbers'] : []),
        ...(values.flags.symbols === false ? ['--no-symbols'] : []),
      ],
    }),
    example: () => ({
      fields: { length: '24', count: '3' },
      flags: { lowercase: true, uppercase: true, numbers: true, symbols: true },
    }),
  },
  {
    id: 'jwt',
    fields: [{ id: 'input', label: 'JWT token', multiline: true, placeholder: 'header.payload.signature' }],
    run: (values) => ({ argv: ['jwt'], stdin: values.fields.input ?? '' }),
    example: () => ({ fields: { input: JWT_EXAMPLE } }),
  },
  codecSpec(
    'basicauth',
    [
      { value: 'encode', label: 'Generate', exampleInput: 'ada:secret' },
      { value: 'decode', label: 'Decode', exampleInput: 'Authorization: Basic YWRhOnNlY3JldA==' },
    ],
    'encode',
  ),
  stdinOnly('color', 'Color', '#3b82f6, rgb(59, 130, 246) or hsl(217, 91%, 60%)', '#ff6b35'),
  {
    id: 'contrast',
    fields: [
      { id: 'foreground', label: 'Foreground', defaultValue: '#3b82f6', placeholder: '#777777' },
      { id: 'background', label: 'Background', defaultValue: '#ffffff', placeholder: '#ffffff' },
    ],
    run: (values) => ({
      argv: ['contrast', (values.fields.foreground ?? '').trim(), (values.fields.background ?? '').trim()],
    }),
    example: () => ({ fields: { foreground: '#777777', background: '#ffffff' } }),
  },
  stdinOnly('aspect', 'Size or ratio', '1920x1080 or 16:9', '1920x1080'),
];

export const TOOL_SPECS: ToolSpec[] = SPECS;

const SPEC_BY_ID = new Map(TOOL_SPECS.map((spec) => [spec.id, spec]));

export function getToolSpec(id: string): ToolSpec {
  const spec = SPEC_BY_ID.get(id);
  if (!spec) throw new Error(`No interactive form for tool "${id}".`);
  return spec;
}

export function defaultValues(spec: ToolSpec): ToolValues {
  return {
    fields: Object.fromEntries(spec.fields.map((field) => [field.id, field.defaultValue ?? ''])),
    choices: Object.fromEntries((spec.choices ?? []).map((choice) => [choice.id, choice.defaultValue])),
    flags: Object.fromEntries((spec.flags ?? []).map((flag) => [flag.id, flag.defaultValue])),
  };
}

export function exampleValues(spec: ToolSpec, current: ToolValues): ToolValues {
  const base = defaultValues(spec);
  const patch: ExamplePatch = spec.example ? spec.example(current) : {};
  return {
    fields: { ...base.fields, ...(patch.fields ?? {}) },
    choices: { ...base.choices, ...(patch.choices ?? {}) },
    flags: { ...base.flags, ...(patch.flags ?? {}) },
  };
}

export function visibleFields(spec: ToolSpec, values: ToolValues): FieldSpec[] {
  return spec.fields.filter((field) => !field.when || field.when(values));
}

export function visibleChoices(spec: ToolSpec, values: ToolValues): ChoiceSpec[] {
  return (spec.choices ?? []).filter((choice) => !choice.when || choice.when(values));
}

export function visibleFlags(spec: ToolSpec, values: ToolValues): FlagSpec[] {
  return (spec.flags ?? []).filter((flag) => !flag.when || flag.when(values));
}
