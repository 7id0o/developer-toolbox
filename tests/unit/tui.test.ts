import { PassThrough } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { runCli, type CliIO } from '../../src/cli/run';
import { CLI_TOOLS } from '../../src/cli/catalog';
import { TuiApp, type Frame } from '../../src/cli/tui/app';
import {
  charWidth,
  clipDisplay,
  displayWidth,
  sanitizeLine,
  stripAnsi,
  truncateDisplay,
  wrapDisplay,
} from '../../src/cli/tui/display';
import { InputParser } from '../../src/cli/tui/events';
import {
  TOOL_SPECS,
  defaultValues,
  exampleValues,
  getToolSpec,
  visibleChoices,
  visibleFields,
  visibleFlags,
} from '../../src/cli/tui/forms';
import { runTui } from '../../src/cli/tui/run';

function hit(frame: Frame, id: string): { col: number; row: number; width: number; height: number } {
  const found = frame.hits.find((item) => item.id === id);
  if (!found) throw new Error(`Hit not found: ${id}`);
  return found;
}

async function clickHit(app: TuiApp, frame: Frame, id: string): Promise<Frame> {
  const region = hit(frame, id);
  await app.handleEvent({
    type: 'mouse',
    kind: 'press',
    button: 0,
    col: region.col + Math.floor(region.width / 2),
    row: region.row + Math.floor(region.height / 2),
  });
  return app.render(frame.width, frame.height);
}

async function typeText(app: TuiApp, text: string): Promise<void> {
  for (const char of text) {
    await app.handleEvent({ type: 'key', key: 'char', text: char });
  }
}

async function runSpecValues(specId: string, values: ReturnType<typeof defaultValues>): Promise<{ code: number; stdout: string; stderr: string }> {
  const spec = getToolSpec(specId);
  const request = spec.run(values);
  let stdout = '';
  let stderr = '';
  const io: CliIO = {
    stdout: (text) => {
      stdout += text;
    },
    stderr: (text) => {
      stderr += text;
    },
    ...(request.stdin !== undefined ? { readStdin: async () => request.stdin ?? '' } : {}),
  };
  const code = await runCli(request.argv, io, process.cwd(), {});
  return { code, stdout, stderr };
}

function flattened(frame: Frame): string {
  return frame.plain.replace(/\s+/g, ' ');
}

describe('display helpers', () => {
  it('measures, clips, truncates and wraps text', () => {
    expect(charWidth('a'.codePointAt(0) as number)).toBe(1);
    expect(charWidth('界'.codePointAt(0) as number)).toBe(2);
    expect(displayWidth('café 🚀')).toBe(7);
    expect(truncateDisplay('abcdef', 4)).toBe('abc…');
    expect(clipDisplay('abcdef', 4)).toBe('abcd');
    expect(sanitizeLine('a\tb\x1bc')).toBe('a  b?c');
    expect(wrapDisplay('one two three', 7)).toEqual(['one two', ' three']);
    expect(wrapDisplay('a\n\nb', 10)).toEqual(['a', '', 'b']);
    expect(stripAnsi('\x1b[1;36mhello\x1b[0m')).toBe('hello');
  });
});

describe('terminal input parser', () => {
  it('parses keys, ctrl keys and function keys', () => {
    const parser = new InputParser();
    const events = parser.feed(
      '\x1b[A\x1b[B\x1b[C\x1b[D\x1bOA\x1b[H\x1b[F\x1b[3~\x1b[5~\x1b[6~\x1b[15~\x1b[Z\r\t\x7f\x03\x12x',
    );
    expect(events).toEqual([
      { type: 'key', key: 'up' },
      { type: 'key', key: 'down' },
      { type: 'key', key: 'right' },
      { type: 'key', key: 'left' },
      { type: 'key', key: 'up' },
      { type: 'key', key: 'home' },
      { type: 'key', key: 'end' },
      { type: 'key', key: 'delete' },
      { type: 'key', key: 'pageup' },
      { type: 'key', key: 'pagedown' },
      { type: 'key', key: 'f5' },
      { type: 'key', key: 'backtab' },
      { type: 'key', key: 'enter' },
      { type: 'key', key: 'tab' },
      { type: 'key', key: 'backspace' },
      { type: 'key', key: 'char', text: 'c', ctrl: true },
      { type: 'key', key: 'char', text: 'r', ctrl: true },
      { type: 'key', key: 'char', text: 'x' },
    ]);
  });

  it('parses mouse clicks, wheel events and X10 fallback', () => {
    const parser = new InputParser();
    expect(parser.feed('\x1b[<0;10;5M')).toEqual([{ type: 'mouse', kind: 'press', button: 0, col: 9, row: 4 }]);
    expect(parser.feed('\x1b[<0;10;5m')).toEqual([{ type: 'mouse', kind: 'release', button: 0, col: 9, row: 4 }]);
    expect(parser.feed('\x1b[<64;1;1M')).toEqual([{ type: 'mouse', kind: 'wheel', button: 64, col: 0, row: 0, wheel: -1 }]);
    expect(parser.feed('\x1b[<65;1;1M')).toEqual([{ type: 'mouse', kind: 'wheel', button: 65, col: 0, row: 0, wheel: 1 }]);
    expect(parser.feed('\x1b[<2;3;4M')).toEqual([{ type: 'mouse', kind: 'press', button: 2, col: 2, row: 3 }]);
    expect(parser.feed(`\x1b[M${String.fromCharCode(32 + 0, 33 + 4, 33 + 2)}`)).toEqual([
      { type: 'mouse', kind: 'press', button: 0, col: 4, row: 2 },
    ]);
  });

  it('handles split chunks, bracketed paste and a lone escape', () => {
    const parser = new InputParser();
    expect(parser.feed('\x1b[')).toEqual([]);
    expect(parser.feed('<0;5;6M')).toEqual([{ type: 'mouse', kind: 'press', button: 0, col: 4, row: 5 }]);
    expect(parser.feed('\x1b[200~hello\r\nworld\x1b[201~')).toEqual([{ type: 'paste', text: 'hello\nworld' }]);
    expect(parser.feed('\x1b')).toEqual([]);
    expect(parser.hasPendingEscape()).toBe(true);
    expect(parser.flush()).toEqual([{ type: 'key', key: 'escape' }]);
    expect(parser.flush()).toEqual([]);
  });
});

describe('interactive tool forms', () => {
  it('has one form for every CLI tool in the same order', () => {
    expect(TOOL_SPECS).toHaveLength(CLI_TOOLS.length);
    expect(TOOL_SPECS.map((spec) => spec.id)).toEqual(CLI_TOOLS.map((tool) => tool.id));
  });

  it('runs examples for every tool and every choice option', async () => {
    for (const spec of TOOL_SPECS) {
      const baseValues = defaultValues(spec);
      const examples: Array<{ label: string; values: ReturnType<typeof defaultValues> }> = [
        { label: 'default', values: exampleValues(spec, baseValues) },
      ];
      for (const choice of spec.choices ?? []) {
        for (const option of choice.options) {
          const current = defaultValues(spec);
          current.choices[choice.id] = option.value;
          examples.push({ label: `${choice.id}=${option.value}`, values: exampleValues(spec, current) });
        }
      }
      for (const example of examples) {
        const result = await runSpecValues(spec.id, example.values);
        expect(result.code, `${spec.id} (${example.label}): ${result.stderr}`).toBe(0);
        expect(result.stdout.trim().length, `${spec.id} (${example.label}) should print output`).toBeGreaterThan(0);
      }
      for (const field of visibleFields(spec, baseValues)) {
        expect(field.label.length).toBeGreaterThan(0);
      }
      for (const choice of visibleChoices(spec, baseValues)) {
        expect(choice.options.some((option) => option.value === choice.defaultValue)).toBe(true);
      }
      for (const flag of visibleFlags(spec, baseValues)) {
        expect(typeof flag.defaultValue).toBe('boolean');
      }
    }
  });

  it('shows only applicable fields, choices and flags', () => {
    const json = getToolSpec('json');
    const values = defaultValues(json);
    expect(visibleFields(json, values).map((field) => field.id)).toEqual(['indent', 'input']);
    values.choices.mode = 'minify';
    expect(visibleFields(json, values).map((field) => field.id)).toEqual(['input']);

    const text = getToolSpec('text');
    const textValues = defaultValues(text);
    expect(visibleFlags(text, textValues)).toEqual([]);
    textValues.choices.op = 'sort';
    expect(visibleFlags(text, textValues).map((flag) => flag.id)).toEqual(['desc']);
  });
});

describe('interactive app', () => {
  it('renders the home screen with clickable tools, categories and controls', () => {
    const app = new TuiApp({ version: '1.1.0' });
    const frame = app.render(100, 30);
    expect(frame.plain).toContain('dtb 1.1.0');
    expect(frame.plain).toContain('Developer Toolbox');
    expect(frame.plain).toContain('41 tools');
    expect(frame.plain).toContain('JSON Formatter');
    expect(frame.hits.some((item) => item.id === 'tool:json')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'category:Encoding')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'help')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'quit')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'search')).toBe(true);
    expect(frame.plain.split('\n')).toHaveLength(30);
    for (const line of frame.plain.split('\n')) expect(displayWidth(line)).toBeLessThanOrEqual(100);
  });

  it('filters with category chips and search, then opens the selected tool', async () => {
    const app = new TuiApp();
    let frame = app.render(100, 30);
    frame = await clickHit(app, frame, 'category:Encoding');
    expect(frame.plain).toContain('8 tools');
    expect(frame.plain).toContain('Base64 Converter');
    expect(frame.hits.some((item) => item.id === 'tool:json')).toBe(false);

    await clickHit(app, frame, 'category:All');
    await clickHit(app, frame, 'search');
    await typeText(app, 'jwt');
    frame = app.render(100, 30);
    expect(frame.plain).toContain('2 of 41 tools');
    expect(frame.hits.some((item) => item.id === 'tool:jwt')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'tool:base64url')).toBe(true);
    expect(frame.hits.some((item) => item.id === 'tool:json')).toBe(false);

    // Search matches Base64URL first and JWT second. Move to JWT and open it.
    await app.handleEvent({ type: 'key', key: 'down' });
    await app.handleEvent({ type: 'key', key: 'enter' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('JWT Decoder');
    expect(frame.plain).toContain('JWT token');
    expect(frame.plain).toContain('[ Run ]');
    expect(frame.plain).toContain('[ Example ]');
    expect(frame.plain).toContain('[ ? Help ]');

    frame = await clickHit(app, frame, 'button:back');
    expect(frame.plain).toContain('Developer Toolbox');
    expect(frame.plain).toContain('2 of 41 tools');
  });

  it('scrolls the list with the wheel and arrow buttons', async () => {
    const app = new TuiApp();
    const before = app.render(80, 24);
    expect(before.hits.some((item) => item.id === 'tool:json')).toBe(true);
    await app.handleEvent({ type: 'mouse', kind: 'wheel', button: 65, col: 0, row: 0, wheel: 1 });
    const afterWheel = app.render(80, 24);
    expect(afterWheel.hits.some((item) => item.id === 'tool:json')).toBe(false);
    expect(afterWheel.plain).not.toContain('▸ JSON Formatter');
    await clickHit(app, afterWheel, 'list-up');
    const afterUp = app.render(80, 24);
    expect(afterUp.hits.some((item) => item.id === 'tool:json')).toBe(true);
  });

  it('opens and closes the help overlay with mouse and keyboard', async () => {
    const app = new TuiApp();
    let frame = app.render(90, 26);
    frame = await clickHit(app, frame, 'help');
    expect(frame.plain).toContain('Developer Toolbox help');
    expect(frame.plain).toContain('Mouse');
    expect(frame.plain).toContain('Click a tool');
    expect(frame.hits.some((item) => item.id === 'help-close')).toBe(true);
    await app.handleEvent({ type: 'mouse', kind: 'press', button: 0, col: 2, row: 2 });
    frame = app.render(90, 26);
    expect(frame.plain).toContain('41 tools');

    await app.handleEvent({ type: 'key', key: 'char', text: '?' });
    frame = app.render(90, 26);
    expect(frame.plain).toContain('Developer Toolbox help');
    await app.handleEvent({ type: 'key', key: 'escape' });
    frame = app.render(90, 26);
    expect(frame.plain).toContain('41 tools');
  });

  it('shows secret fields masked and copies output with the Copy button', async () => {
    const copied: string[] = [];
    const app = new TuiApp({
      copy: (text) => {
        copied.push(text);
        return true;
      },
    });
    let frame = app.render(100, 32);
    frame = await clickHit(app, frame, 'category:Security');
    frame = await clickHit(app, frame, 'tool:hmac');
    expect(frame.plain).toContain('HMAC Generator');
    expect(frame.plain).toContain('[ Example ]');
    frame = await clickHit(app, frame, 'button:example');
    expect(flattened(frame)).toContain('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
    expect(frame.plain).toMatch(/Secret key\s+\[•/);
    expect(frame.hits.some((item) => item.id === 'button:copy')).toBe(true);
    frame = await clickHit(app, frame, 'button:copy');
    expect(copied).toHaveLength(1);
    expect(copied[0]).toBe('f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
    expect(frame.plain).toContain('Copied output to clipboard.');
  });

  it('edits fields with the keyboard, runs with F5 and Ctrl+R, and navigates options', async () => {
    const app = new TuiApp();
    let frame = app.render(100, 30);
    frame = await clickHit(app, frame, 'tool:hex');
    expect(frame.plain).toContain('Hex Encoder / Decoder');
    await typeText(app, 'hi');
    frame = app.render(100, 30);
    expect(frame.plain).toContain('hi');
    await app.handleEvent({ type: 'key', key: 'f5' });
    frame = app.render(100, 30);
    expect(flattened(frame)).toContain('6869');

    // Backtab from the input field goes to the mode group.
    await app.handleEvent({ type: 'key', key: 'backtab' });
    await app.handleEvent({ type: 'key', key: 'right' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('● Decode');

    // Clear the input, type the encoded value and run with Ctrl+R.
    await clickHit(app, frame, 'field:input');
    await app.handleEvent({ type: 'key', key: 'backspace' });
    await app.handleEvent({ type: 'key', key: 'backspace' });
    await typeText(app, '6869');
    frame = app.render(100, 30);
    expect(frame.plain).not.toContain('  │ hi');
    await app.handleEvent({ type: 'key', key: 'char', text: 'r', ctrl: true });
    frame = app.render(100, 30);
    expect(frame.plain).toMatch(/│ hi\s+│/);

    // Reset restores the default mode and clears the output.
    frame = await clickHit(app, frame, 'button:reset');
    expect(frame.plain).toContain('● Encode');
    expect(frame.plain).not.toContain('  Output');
  });

  it('runs, examples, copies, resets and goes back with single-key shortcuts outside fields', async () => {
    const copied: string[] = [];
    const app = new TuiApp({
      copy: (text) => {
        copied.push(text);
        return true;
      },
    });
    let frame = app.render(100, 30);
    await clickHit(app, frame, 'tool:hex');
    await app.handleEvent({ type: 'key', key: 'backtab' });
    await app.handleEvent({ type: 'key', key: 'char', text: 'e' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('  Output');
    expect(frame.hits.some((item) => item.id === 'button:copy')).toBe(true);

    await app.handleEvent({ type: 'key', key: 'char', text: 'c' });
    frame = app.render(100, 30);
    expect(copied).toHaveLength(1);
    expect(frame.plain).toContain('Copied output to clipboard.');

    await app.handleEvent({ type: 'key', key: 'char', text: 's' });
    frame = app.render(100, 30);
    expect(frame.plain).not.toContain('  Output');

    await app.handleEvent({ type: 'key', key: 'backtab' });
    await app.handleEvent({ type: 'key', key: 'char', text: 'e' });
    await app.handleEvent({ type: 'key', key: 'char', text: 'r' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('  Output');

    await app.handleEvent({ type: 'key', key: 'char', text: 'b' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('41 tools');
    expect(frame.plain).toContain('Developer Toolbox');
  });

  it('pastes multi-line text into a field and runs JSON formatting by mouse', async () => {
    const app = new TuiApp();
    let frame = app.render(100, 30);
    frame = await clickHit(app, frame, 'tool:json');
    await clickHit(app, frame, 'field:input');
    await app.handleEvent({ type: 'paste', text: '{"a":1,"b":[true]}' });
    frame = app.render(100, 30);
    expect(frame.plain).toContain('{"a":1,"b":[true]}');
    frame = await clickHit(app, frame, 'button:run');
    expect(frame.plain).toContain('"a": 1');
    expect(frame.plain).toContain('"b": [');
  });

  it('toggles checkboxes and flags, shows errors and handles examples', async () => {
    const copied: string[] = [];
    const app = new TuiApp({
      copy: (text) => {
        copied.push(text);
        return true;
      },
    });
    let frame = app.render(100, 30);
    frame = await clickHit(app, frame, 'category:Security');
    frame = await clickHit(app, frame, 'tool:password');
    frame = await clickHit(app, frame, 'flag:uppercase');
    frame = await clickHit(app, frame, 'flag:numbers');
    frame = await clickHit(app, frame, 'flag:symbols');
    frame = await clickHit(app, frame, 'button:run');
    frame = await clickHit(app, frame, 'button:copy');
    expect(copied[0]).toMatch(/^[a-z]{20}$/);

    frame = await clickHit(app, frame, 'button:back');
    frame = await clickHit(app, frame, 'category:Design');
    frame = await clickHit(app, frame, 'tool:contrast');
    frame = await clickHit(app, frame, 'button:example');
    expect(frame.plain).toContain('4.48:1');

    // Empty colors show an error panel, not a crash.
    frame = await clickHit(app, frame, 'button:reset');
    frame = await clickHit(app, frame, 'field:foreground');
    for (let i = 0; i < 7; i += 1) await app.handleEvent({ type: 'key', key: 'backspace' });
    frame = await clickHit(app, frame, 'field:background');
    for (let i = 0; i < 7; i += 1) await app.handleEvent({ type: 'key', key: 'backspace' });
    frame = await clickHit(app, frame, 'button:run');
    expect(frame.plain).toContain('  Error');
    expect(frame.plain).toContain('  │ ');
  });

  it('quits from the Quit button and Ctrl+C and ignores clicks outside controls', async () => {
    const app = new TuiApp();
    const frame = app.render(80, 24);
    expect(await app.handleEvent({ type: 'mouse', kind: 'press', button: 0, col: 0, row: 0 })).toBe('continue');
    const quit = hit(frame, 'quit');
    expect(await app.handleEvent({ type: 'mouse', kind: 'press', button: 0, col: quit.col, row: quit.row })).toBe('exit');
    const app2 = new TuiApp();
    expect(await app2.handleEvent({ type: 'key', key: 'char', text: 'c', ctrl: true })).toBe('exit');
  });
});

describe('interactive terminal runner', () => {
  it('enters the screen, handles a mouse click, runs a tool and restores the terminal', async () => {
    const initial = new TuiApp();
    const initialFrame = initial.render(100, 30);
    const region = hit(initialFrame, 'tool:base64');
    const col = region.col + 2;
    const row = region.row;

    const input = new PassThrough() as PassThrough & { isTTY: boolean; isRaw: boolean; setRawMode: (mode: boolean) => void };
    input.isTTY = true;
    input.isRaw = false;
    const rawModes: boolean[] = [];
    input.setRawMode = (mode: boolean) => {
      rawModes.push(mode);
      input.isRaw = mode;
    };
    const output = new PassThrough() as PassThrough & { isTTY: boolean; columns: number; rows: number };
    output.isTTY = true;
    output.columns = 100;
    output.rows = 30;
    let rawOutput = '';
    output.on('data', (chunk: Buffer) => {
      rawOutput += chunk.toString();
    });

    const done = runTui({ input, output, error: output, copy: () => true, version: '1.1.0' });
    input.write(`\x1b[<0;${col + 1};${row + 1}M`);
    input.write('hi');
    input.write('\x12');
    input.write('\x03');
    await done;

    const plain = stripAnsi(rawOutput);
    expect(plain).toContain('Base64 Converter');
    expect(plain).toContain('aGk=');
    expect(rawOutput).toContain('\x1b[?1049h');
    expect(rawOutput).toContain('\x1b[?1000h');
    expect(rawOutput).toContain('\x1b[?1006h');
    expect(rawOutput).toContain('\x1b[?1049l');
    expect(rawModes).toEqual([true, false]);
    expect(input.isRaw).toBe(false);
  });
});
