import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { afterAll, describe, expect, it } from 'vitest';
import { runCli, CLI_VERSION, type CliIO } from '../../src/cli/run';
import { runShell, splitCommandLine } from '../../src/cli/shell';
import { CLI_TOOLS } from '../../src/cli/catalog';
import { TOOLS } from '../../src/tools/registry';

const scratch = mkdtempSync(join(tmpdir(), 'dtb-cli-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

function makeIo(stdin?: string) {
  let out = '';
  let err = '';
  const io: CliIO = {
    stdout: (text) => {
      out += text;
    },
    stderr: (text) => {
      err += text;
    },
    ...(stdin !== undefined ? { readStdin: async () => stdin } : {}),
  };
  return { io, out: () => out, err: () => err };
}

async function run(argv: string[], stdin?: string, env: NodeJS.ProcessEnv = {}) {
  const harness = makeIo(stdin);
  const code = await runCli(argv, harness.io, scratch, env);
  return { code, stdout: harness.out(), stderr: harness.err() };
}

describe('catalog and help', () => {
  it('keeps the CLI catalog and the web registry in sync', () => {
    expect(CLI_TOOLS).toHaveLength(41);
    expect(TOOLS).toHaveLength(41);
    expect(CLI_TOOLS.map((tool) => tool.id)).toEqual(TOOLS.map((tool) => tool.id));
    expect(CLI_TOOLS.map((tool) => tool.name)).toEqual(TOOLS.map((tool) => tool.name));
  });

  it('shows general help, version, list and search', async () => {
    const help = await run([]);
    expect(help.code).toBe(0);
    expect(help.stdout).toContain('dtb 1.1.0');
    expect(help.stdout).toContain('41 tools in 8 categories');

    const version = await run(['--version']);
    expect(version.stdout.trim()).toBe(`dtb ${CLI_VERSION}`);

    const list = await run(['list']);
    expect(list.code).toBe(0);
    expect(list.stdout).toContain('Developer Toolbox — 41 tools');
    for (const category of ['Data', 'Encoding', 'Web', 'Text', 'Time & IDs', 'Numbers', 'Security', 'Design']) {
      expect(list.stdout).toContain(category);
    }
    expect(list.stdout).toContain('jwt');
    expect(list.stdout).toContain('subnet');

    const filtered = await run(['list', '--category', 'encoding']);
    expect(filtered.stdout).toContain('Base64 Converter');
    expect(filtered.stdout).not.toContain('IPv4 Subnet Calculator');

    const json = await run(['list', '--category', 'data', '--json']);
    const parsed = JSON.parse(json.stdout) as Array<{ id: string; category: string }>;
    expect(parsed.map((item) => item.id)).toEqual(['json', 'jsoncsv', 'jsonstring']);
    expect(parsed.every((item) => item.category === 'Data')).toBe(true);

    expect((await run(['list', '--category', 'nope'])).code).toBe(1);
    expect((await run(['list', '--bad'])).code).toBe(1);
  });

  it('searches by name and keyword', async () => {
    const search = await run(['search', 'jwt']);
    expect(search.code).toBe(0);
    expect(search.stdout).toContain('JWT Decoder');
    expect(search.stdout).toContain('Base64URL Converter');

    const none = await run(['search', 'zzzz-nothing']);
    expect(none.stdout).toContain('No tools match');
    expect((await run(['search'])).code).toBe(1);
  });

  it('shows help for a tool and rejects unknown commands with suggestions', async () => {
    const toolHelp = await run(['base', '--help']);
    expect(toolHelp.code).toBe(0);
    expect(toolHelp.stdout).toContain('Number Base Converter (dtb base)');
    expect(toolHelp.stdout).toContain('dtb base <number>');

    const viaHelp = await run(['help', 'json']);
    expect(viaHelp.stdout).toContain('JSON Formatter (dtb json)');

    const unknown = await run(['jwtdecode']);
    expect(unknown.code).toBe(1);
    expect(unknown.stderr).toContain('Unknown command or tool: "jwtdecode"');
    expect(unknown.stderr).toContain('Did you mean: jwt');
  });
});

describe('JSON and codecs', () => {
  it('formats, minifies and validates JSON from arguments, stdin and files', async () => {
    const formatted = await run(['json', 'format', '{"a":1,"b":[true,null]}']);
    expect(formatted.code).toBe(0);
    expect(formatted.stdout).toBe('{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}\n');

    const indented = await run(['json', '--indent', '4'], '{"a":1}');
    expect(indented.stdout).toBe('{\n    "a": 1\n}\n');

    const minified = await run(['json', 'minify'], '{\n  "a": 1\n}\n');
    expect(minified.stdout).toBe('{"a":1}\n');

    const flag = await run(['json', '--minify', '{"a": 1}']);
    expect(flag.stdout).toBe('{"a":1}\n');

    writeFileSync(join(scratch, 'input.json'), '{"from":"file"}');
    const fromFile = await run(['json', '--file', 'input.json']);
    expect(fromFile.stdout).toContain('"from": "file"');

    const invalid = await run(['json', '{"a":}']);
    expect(invalid.code).toBe(1);
    expect(invalid.stderr).toContain('error: Invalid JSON');
    expect((await run(['json', '--minify', '--indent', '2', '{}'])).code).toBe(1);
    expect((await run(['json', '--indent', 'x', '{}'])).code).toBe(1);
    expect((await run(['json', 'format', '--bogus', '{}'])).code).toBe(1);
  });

  it('encodes and decodes through every codec', async () => {
    expect((await run(['base64', 'encode', 'Hello, 世界 👋'])).stdout.trim()).toBe('SGVsbG8sIOS4lueVjCDwn5GL');
    expect((await run(['base64', 'decode'], 'SGVsbG8sIOS4lueVjCDwn5GL')).stdout.trim()).toBe('Hello, 世界 👋');

    expect((await run(['base64url', 'encode', '👋'])).stdout.trim()).toBe('8J-Riw');
    expect((await run(['base64url', 'decode', '8J-Riw'])).stdout.trim()).toBe('👋');

    expect((await run(['url', 'encode', 'a b&c'])).stdout.trim()).toBe('a%20b%26c');
    expect((await run(['url', 'decode', 'a%20b%26c'])).stdout.trim()).toBe('a b&c');

    expect((await run(['hex', 'encode', 'hi'])).stdout.trim()).toBe('6869');
    expect((await run(['hex', 'decode', '68 69'])).stdout.trim()).toBe('hi');

    expect((await run(['binary', 'encode', 'hi'])).stdout.trim()).toBe('01101000 01101001');
    expect((await run(['binary', 'decode', '01101000 01101001'])).stdout.trim()).toBe('hi');

    expect((await run(['unicode', 'escape', 'café'])).stdout.trim()).toBe('caf\\u00E9');
    expect((await run(['unicode', 'unescape', 'caf\\u00E9'])).stdout.trim()).toBe('café');

    expect((await run(['html', 'escape', '<a & "b">'])).stdout.trim()).toBe('&lt;a &amp; &quot;b&quot;&gt;');
    expect((await run(['html', 'unescape', '&lt;p&gt;Hi&lt;/p&gt;'])).stdout.trim()).toBe('<p>Hi</p>');

    const badOp = await run(['hex', 'sideways', 'hi']);
    expect(badOp.code).toBe(1);
    expect(badOp.stderr).toContain('Choose an operation: encode or decode');
    expect((await run(['hex', 'decode', 'zz'])).code).toBe(1);
  });

  it('converts JSON and CSV in both directions', async () => {
    const csv = await run(['jsoncsv', 'to-csv', '[{"name":"Ada","role":"Engineer"},{"name":"Linus","lang":"C"}]']);
    expect(csv.stdout).toBe('name,role,lang\nAda,Engineer,\nLinus,,C\n');

    const csvInput = 'name,note\n"Doe, Jane","She said ""hi"""';
    const json = await run(['jsoncsv', 'to-json'], csvInput);
    expect(JSON.parse(json.stdout)).toEqual([{ name: 'Doe, Jane', note: 'She said "hi"' }]);
    expect((await run(['jsoncsv', 'to-csv', '{"a":1}'])).code).toBe(1);
  });
});

describe('text tools', () => {
  it('runs case conversions', async () => {
    expect((await run(['case', 'camel', 'hello World_test'])).stdout.trim()).toBe('helloWorldTest');
    expect((await run(['case', 'snake', 'hello World_test'])).stdout.trim()).toBe('hello_world_test');
    expect((await run(['case', 'kebab', 'hello World_test'])).stdout.trim()).toBe('hello-world-test');
    expect((await run(['case', 'pascal', 'hello World_test'])).stdout.trim()).toBe('HelloWorldTest');
    expect((await run(['case', 'constant', 'hello World_test'])).stdout.trim()).toBe('HELLO_WORLD_TEST');
    expect((await run(['case', 'title', 'hello world'])).stdout.trim()).toBe('Hello World');
    expect((await run(['case', 'sentence', 'HELLO WORLD'])).stdout.trim()).toBe('Hello world');
    expect((await run(['case', 'nope', 'hello'])).code).toBe(1);
  });

  it('slugifies text and cleans whitespace', async () => {
    expect((await run(['slug', 'Hello', 'World!', 'Café', '&', 'Tea'])).stdout.trim()).toBe('hello-world-cafe-and-tea');
    expect((await run(['slug'], 'Crème brûlée')).stdout.trim()).toBe('creme-brulee');

    expect((await run(['whitespace', 'collapse'], '  a   b  \n\n  c  ')).stdout).toBe('a b\n\nc\n');
    expect((await run(['whitespace', 'trim'], '  a  \n  b  ')).stdout).toBe('a\nb\n');
    expect((await run(['whitespace', 'blank'], 'a\n\n  \nb\n')).stdout).toBe('a\nb\n');
    expect((await run(['whitespace', 'all'], ' a b\nc ')).stdout.trim()).toBe('abc');
    expect((await run(['whitespace', 'nope', 'a'])).code).toBe(1);
  });

  it('generates lorem ipsum by paragraphs, sentences and words', async () => {
    const paragraphs = await run(['lorem', '2']);
    expect(paragraphs.stdout.trim().split('\n\n')).toHaveLength(2);
    expect(paragraphs.stdout).toContain('Lorem ipsum dolor sit amet');

    const sentences = await run(['lorem', '--sentences', '3']);
    expect((sentences.stdout.trim().match(/\./g) ?? []).length).toBe(3);

    const words = await run(['lorem', '--words', '5']);
    expect(words.stdout.trim()).toBe('lorem ipsum dolor sit amet');

    expect((await run(['lorem', '--words', '5', '--sentences', '2'])).code).toBe(1);
    expect((await run(['lorem', '2', '--words', '5'])).code).toBe(1);
    expect((await run(['lorem', 'abc'])).code).toBe(1);
    expect((await run(['lorem', '--words', '201'])).code).toBe(1);
  });

  it('runs text utilities including live statistics and reverse sort', async () => {
    const stats = await run(['text', 'stats'], 'hello world\nsecond line');
    expect(stats.stdout).toBe('Characters: 23\nCharacters (no spaces): 20\nWords: 4\nLines: 2\n');
    expect((await run(['text', 'upper', 'héllo'])).stdout.trim()).toBe('HÉLLO');
    expect((await run(['text', 'lower', 'HÉLLO'])).stdout.trim()).toBe('héllo');
    expect((await run(['text', 'dedupe'], 'b\na\nb\n')).stdout).toBe('b\na\n');
    expect((await run(['text', 'sort'], 'b\nA\nc')).stdout).toBe('A\nb\nc\n');
    expect((await run(['text', 'sort', '--desc'], 'b\nA\nc')).stdout).toBe('c\nb\nA\n');
    expect((await run(['text', 'trim'], '  a  \n  b  ')).stdout).toBe('a\nb\n');
    expect((await run(['text', 'nope', 'x'])).code).toBe(1);
    expect((await run(['text'])).code).toBe(1);
  });

  it('compares text and files with diff', async () => {
    const inline = await run(['diff', '--a', 'a\nb\nc', '--b', 'a\nc\nd']);
    expect(inline.code).toBe(0);
    expect(inline.stdout).toContain('- b');
    expect(inline.stdout).toContain('+ d');
    expect(inline.stdout).toContain('Added: 1, removed: 1, unchanged: 2');

    writeFileSync(join(scratch, 'before.txt'), 'one\ntwo\n');
    writeFileSync(join(scratch, 'after.txt'), 'one\nthree\n');
    const files = await run(['diff', 'before.txt', 'after.txt']);
    expect(files.stdout).toContain('- two');
    expect(files.stdout).toContain('+ three');

    const fileFlags = await run(['diff', '--a-file', 'before.txt', '--b-file', 'after.txt']);
    expect(fileFlags.stdout).toBe(files.stdout);

    expect((await run(['diff', 'only-one.txt'])).code).toBe(1);
    expect((await run(['diff', '--a', 'x'])).code).toBe(1);
    expect((await run(['diff', 'missing.txt', 'after.txt'])).stderr).toContain('Cannot read file "missing.txt"');
  });
});

describe('web, time, numbers and security tools', () => {
  it('parses URLs, looks up HTTP statuses and converts chmod', async () => {
    const url = await run(['urlparse', 'https://example.com:8080/search?q=hello+world&page=2#results']);
    expect(url.stdout).toContain('Host: example.com');
    expect(url.stdout).toContain('Port: 8080');
    expect(url.stdout).toContain('q = hello world');
    expect((await run(['urlparse', 'not a url'])).code).toBe(1);

    const status = await run(['httpstatus', '404']);
    expect(status.stdout).toBe('404 Not Found\nThe server cannot find the requested resource.\nCategory: Client error\n');
    const statuses = await run(['httpstatus', '--list']);
    expect(statuses.stdout).toContain('100 Continue');
    expect(statuses.stdout).toContain('511 Network Authentication Required');
    expect((await run(['httpstatus', '999'])).code).toBe(1);
    expect((await run(['httpstatus', 'abc'])).code).toBe(1);

    expect((await run(['chmod', '755'])).stdout).toContain('Symbolic: rwxr-xr-x');
    expect((await run(['chmod', 'rwxr-xr-x'])).stdout).toContain('Octal: 0755');
    expect((await run(['chmod', '4755'])).stdout).toContain('Special bits: setuid');
    expect((await run(['chmod', '999'])).code).toBe(1);
  });

  it('converts .env files in all modes', async () => {
    const toJson = await run(['dotenv', 'to-json'], '# app\nAPP_NAME=toolbox\nexport PORT=3000\nGREETING="hello world"\n');
    expect(JSON.parse(toJson.stdout)).toEqual({ APP_NAME: 'toolbox', PORT: '3000', GREETING: 'hello world' });

    const toEnv = await run(['dotenv', 'to-env', '{"PORT":3000,"GREETING":"hello world"}']);
    expect(toEnv.stdout).toBe('PORT=3000\nGREETING="hello world"\n');

    const toShell = await run(['dotenv', 'to-shell', "A=1\nB=it's ok"]);
    expect(toShell.stdout).toBe("export A='1'\nexport B='it'\\''s ok'\n");
    expect((await run(['dotenv', 'to-json', 'BAD LINE'])).code).toBe(1);
  });

  it('converts timestamps, UUIDs and durations', async () => {
    const ts = await run(['timestamp', '1700000000']);
    expect(ts.stdout).toContain('Parsed as: Unix timestamp (seconds)');
    expect(ts.stdout).toContain('ISO 8601 (UTC): 2023-11-14T22:13:20.000Z');
    expect(ts.stdout).toContain('Unix milliseconds: 1700000000000');

    const date = await run(['timestamp', '2024-01-31T12:00:00Z']);
    expect(date.stdout).toContain('Parsed as: Date string');
    expect(date.stdout).toContain('Unix seconds: 1706702400');
    expect((await run(['timestamp', 'nope'])).code).toBe(1);

    const uuids = await run(['uuid', '3']);
    const lines = uuids.stdout.trim().split('\n');
    expect(lines).toHaveLength(3);
    expect(lines.every((line) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(line))).toBe(true);
    expect((await run(['uuid', '101'])).code).toBe(1);
    expect((await run(['uuid', 'many'])).code).toBe(1);

    const duration = await run(['duration', '2024-01-01T00:00:00Z', '2024-01-04T05:06:07Z']);
    expect(duration.stdout).toContain('Difference: 3 days, 5 hours, 6 minutes, 7 seconds');
    expect(duration.stdout).toContain('ISO 8601 duration: P3DT5H6M7S');
    expect((await run(['duration', '2024-01-01'])).code).toBe(1);
  });

  it('explains cron expressions and lists next runs', async () => {
    const cron = await run(['cron', '*/15 9-17 * * 1-5', '--count', '3']);
    expect(cron.code).toBe(0);
    expect(cron.stdout).toContain('Expression: */15 9-17 * * 1-5');
    expect(cron.stdout).toContain('Minute: */15 (0, 15, 30, 45)');
    expect(cron.stdout).toContain('Next runs (local time):');
    const runLines = cron.stdout.split('\n').filter((line) => /^ {2}\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(line));
    expect(runLines).toHaveLength(3);
    expect((await run(['cron', '* * * *'])).code).toBe(1);
    expect((await run(['cron', '0 0 31 2 *'])).code).toBe(1);
  });

  it('converts number bases, byte sizes and subnets', async () => {
    const all = await run(['base', '255']);
    expect(all.stdout).toBe('bin: 0b11111111\noct: 0o377\ndec: 255\nhex: 0xff\n');
    expect((await run(['base', 'ff', '--from', 'hex', '--to', 'dec'])).stdout.trim()).toBe('255');
    expect((await run(['base', '255', '--to', 'hex'])).stdout.trim()).toBe('0xff');
    expect((await run(['base', '0b1010', '--to', 'dec'])).stdout.trim()).toBe('10');
    expect((await run(['base', '102', '--from', 'bin'])).code).toBe(1);
    expect((await run(['base', '10', '--to', 'base36'])).code).toBe(1);
    expect((await run(['base', '10', '--from', 'base36'])).code).toBe(1);

    const bytes = await run(['bytes', '1.5 GB']);
    expect(bytes.stdout).toContain('MB: 1500 MB');
    expect(bytes.stdout).toContain('MiB: 1430.511475 MiB');
    expect((await run(['bytes', '1.5 GB', '--to', 'MiB'])).stdout.trim()).toBe('1430.511475 MiB');
    expect((await run(['bytes', '1 GiB', '--to', 'MiB'])).stdout.trim()).toBe('1024 MiB');
    expect((await run(['bytes', 'lots'])).code).toBe(1);
    expect((await run(['bytes', '1 GB', '--to', 'XB'])).code).toBe(1);

    const subnet = await run(['subnet', '192.168.1.10/24']);
    expect(subnet.stdout).toContain('CIDR: 192.168.1.0/24');
    expect(subnet.stdout).toContain('Broadcast: 192.168.1.255');
    expect(subnet.stdout).toContain('Usable hosts: 254');
    expect((await run(['subnet', '192.168.1.10/33'])).code).toBe(1);
  });

  it('hashes text, makes HMACs and generates passwords and random strings', async () => {
    expect((await run(['hash'], 'hello')).stdout.trim()).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');
    expect((await run(['hash', 'sha512', 'hello'])).stdout.trim()).toBe(
      '9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043',
    );
    expect((await run(['hash', '--file', 'nope.txt'])).code).toBe(1);

    const hmac = await run(['hmac', 'The quick brown fox jumps over the lazy dog', '--secret', 'key']);
    expect(hmac.stdout.trim()).toBe('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
    const hmac512 = await run(['hmac', 'Hi There', '--secret', '\x0b'.repeat(20), '--algorithm', 'sha512']);
    expect(hmac512.stdout.trim()).toBe(
      '87aa7cdea5ef619d4ff0b4241a1d6cb02379f4e2ce4ec2787ad0b30545e17cdedaa833b7d6b8a702038b274eaea3f4e4be9d914eeb61f1702e696c203a126854',
    );
    expect((await run(['hmac', 'msg'], '', { DTB_SECRET: 'env-secret' })).stdout.trim()).toBe(
      await (await import('../../src/tools/hmac')).createHmac('msg', 'env-secret'),
    );
    expect((await run(['hmac', 'msg'])).code).toBe(1);
    expect((await run(['hmac', 'msg', '--secret', 'k', '--algorithm', 'md5'])).code).toBe(1);

    const password = await run(['password', '24', '--no-symbols', '--no-numbers']);
    expect(password.stdout.trim()).toMatch(/^[A-Za-z]{24}$/);
    expect((await run(['password', '3'])).code).toBe(1);
    expect((await run(['password', '--no-lowercase', '--no-uppercase', '--no-numbers', '--no-symbols'])).code).toBe(1);

    const random = await run(['random', '16', '--count', '3', '--no-lowercase', '--no-symbols']);
    const lines = random.stdout.trim().split('\n');
    expect(lines).toHaveLength(3);
    expect(lines.every((line) => /^[A-Z0-9]{16}$/.test(line))).toBe(true);
    expect((await run(['random', '0'])).code).toBe(1);
    expect((await run(['random', '--count', '0'])).code).toBe(1);
  });

  it('decodes JWTs, converts colors and checks contrast', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: '42', exp: 1700000000 })).toString('base64url');
    const jwt = await run(['jwt', `${header}.${payload}.c2ln`]);
    expect(jwt.stdout).toContain('"alg": "HS256"');
    expect(jwt.stdout).toContain('Signature (not verified): c2ln');
    expect(jwt.stdout).toContain('Expires: 2023-11-14T22:13:20.000Z (expired)');
    expect(jwt.stdout).toContain('signature was not verified');
    expect((await run(['jwt', 'not.a.jwt'])).code).toBe(1);

    const color = await run(['color', '#ff6b35']);
    expect(color.stdout).toBe('HEX: #ff6b35\nRGB: rgb(255, 107, 53)\nHSL: hsl(16, 100%, 60%)\n');
    expect((await run(['color', '#12'])).code).toBe(1);

    const contrast = await run(['contrast', '#000', '#fff']);
    expect(contrast.stdout).toContain('Contrast ratio: 21.00:1');
    expect(contrast.stdout).toContain('AA normal text (4.5:1): pass');
    expect((await run(['contrast', '#777', '#fff'])).stdout).toContain('AA normal text (4.5:1): fail');
    expect((await run(['contrast', '#000'])).code).toBe(1);
  });

  it('reads files, writes output files and reports missing input or files', async () => {
    writeFileSync(join(scratch, 'words.txt'), '  Hello   World  \n');
    const slug = await run(['slug', '--file', 'words.txt']);
    expect(slug.stdout.trim()).toBe('hello-world');

    const written = await run(['slug', 'Hello World', '--output', 'slug.txt']);
    expect(written.code).toBe(0);
    expect(written.stdout).toBe('');
    expect(readFileSync(join(scratch, 'slug.txt'), 'utf8')).toBe('hello-world\n');

    const missing = await run(['slug', '--file', 'nope.txt']);
    expect(missing.code).toBe(1);
    expect(missing.stderr).toContain('Cannot read file "nope.txt"');

    const unwritable = await run(['slug', 'Hello', '--output', 'missing-dir/out.txt']);
    expect(unwritable.code).toBe(1);
    expect(unwritable.stderr).toContain('Cannot write file');

    const noInput = await run(['base64', 'encode']);
    expect(noInput.code).toBe(1);
    expect(noInput.stderr).toContain('No input');
  });
});

describe('added tools', () => {
  it('escapes JSON strings and encodes/decodes Base32', async () => {
    expect((await run(['jsonstring', 'escape', 'a "b"\n'])).stdout.trim()).toBe('"a \\"b\\"\\n"');
    expect((await run(['jsonstring', 'unescape', '"a \\"b\\"\\n"'])).stdout.trim()).toBe('a "b"');
    expect((await run(['jsonstring', 'escape'])).code).toBe(1);
    expect((await run(['base32', 'encode', 'foobar'])).stdout.trim()).toBe('MZXW6YTBOI======');
    expect((await run(['base32', 'decode', 'MZXW6YTBOI======'])).stdout.trim()).toBe('foobar');
    expect((await run(['base32', 'decode', 'MZXW1==='])).code).toBe(1);
  });

  it('looks up MIME types and converts Markdown', async () => {
    const mime = await run(['mime', 'json']);
    expect(mime.code).toBe(0);
    expect(mime.stdout).toContain('MIME type: application/json');
    const listed = await run(['mime', '--list']);
    expect(listed.stdout).toContain('.json — application/json — JSON data');
    expect((await run(['mime', 'nope'])).code).toBe(1);

    const md = await run(['markdown', '# Hello\n\nThis is **bold**.']);
    expect(md.stdout.trim()).toBe('<h1>Hello</h1>\n<p>This is <strong>bold</strong>.</p>');
  });

  it('calculates date info, Roman numerals and aspect ratios', async () => {
    const info = await run(['dateinfo', '2024-01-01']);
    expect(info.stdout).toContain('ISO week: 2024-W01');
    expect(info.stdout).toContain('Unix seconds: 1704067200');
    expect((await run(['dateinfo', 'not-a-date'])).code).toBe(1);

    expect((await run(['roman', '1994'])).stdout.trim()).toBe('MCMXCIV');
    expect((await run(['roman', 'MCMXCIV'])).stdout.trim()).toBe('1994');
    expect((await run(['roman', '4000'])).code).toBe(1);

    const aspect = await run(['aspect', '1920x1080']);
    expect(aspect.stdout).toContain('Ratio: 16:9');
    expect(aspect.stdout).toContain('Orientation: landscape');
    expect((await run(['aspect', 'bad'])).code).toBe(1);
  });

  it('creates and decodes Basic Auth headers', async () => {
    const encoded = await run(['basicauth', 'encode', 'ada:secret']);
    expect(encoded.stdout).toContain('Authorization: Basic YWRhOnNlY3JldA==');
    const decoded = await run(['basicauth', 'decode', 'YWRhOnNlY3JldA==']);
    expect(decoded.stdout).toContain('Username: ada');
    expect(decoded.stdout).toContain('Password: secret');
    expect((await run(['basicauth', 'encode', 'ada'])).code).toBe(1);
  });
});

describe('interactive shell tokenizer', () => {
  it('splits tokens while keeping quoted text together', () => {
    expect(splitCommandLine(`json format '{"a": 1}'`)).toEqual(['json', 'format', '{"a": 1}']);
    expect(splitCommandLine('slug "Hello  World"')).toEqual(['slug', 'Hello  World']);
    expect(splitCommandLine('  a   b  ')).toEqual(['a', 'b']);
    expect(splitCommandLine('base64 encode "say \\"hi\\""')).toEqual(['base64', 'encode', 'say "hi"']);
    expect(splitCommandLine('')).toEqual([]);
    expect(() => splitCommandLine('slug "unclosed')).toThrow(/Unclosed quote/);
  });

  it('runs commands from the interactive shell until exit', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const error = new PassThrough();
    let stdout = '';
    let stderr = '';
    output.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    error.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    const done = runShell({ input, output, error });
    input.write(`json minify '{"a": 1}'\nslug "Hello  World"\nunknown\nbase64 encode hi\nquit\nslug Never Reached\n`);
    input.end();
    await done;
    expect(stdout).toContain(`Developer Toolbox ${CLI_VERSION} shell`);
    expect(stdout).toContain('{"a":1}');
    expect(stdout).toContain('hello-world');
    expect(stdout).toContain('aGk=');
    expect(stdout).not.toContain('never-reached');
    expect(stderr).toContain('Unknown command or tool: "unknown"');
    expect(stderr).not.toContain('Never Reached');
  });
});
