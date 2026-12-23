import { TuiApp, type TuiAppOptions } from './app';
import { InputParser, type TuiEvent } from './events';

interface TuiInput extends NodeJS.ReadableStream {
  isTTY?: boolean;
  isRaw?: boolean;
  setRawMode?: (mode: boolean) => void;
}

interface TuiOutput extends NodeJS.WritableStream {
  isTTY?: boolean;
  columns?: number;
  rows?: number;
}

export interface TuiStreams extends TuiAppOptions {
  input?: TuiInput;
  output?: TuiOutput;
  error?: NodeJS.WritableStream;
}

const ENTER_SCREEN = '\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[?1000h\x1b[?1006h\x1b[?2004h';
const LEAVE_SCREEN = '\x1b[0m\x1b[?2004l\x1b[?1006l\x1b[?1000l\x1b[?7h\x1b[?25h\x1b[?1049l';

/** Run the full-screen interactive UI. Uses mouse reporting, raw mode and an alternate screen. */
export function runTui(options: TuiStreams = {}): Promise<void> {
  const input = options.input ?? (process.stdin as TuiInput);
  const output = options.output ?? (process.stdout as TuiOutput);
  const errorOutput = options.error ?? process.stderr;
  const app = new TuiApp(options);
  const parser = new InputParser();

  const setRawMode = input.setRawMode ? input.setRawMode.bind(input) : undefined;
  const wasRaw = input.isRaw === true;
  if (setRawMode) setRawMode(true);
  if (typeof input.setEncoding === 'function') input.setEncoding('utf8');
  if (typeof input.resume === 'function') input.resume();

  let closed = false;
  let resolveDone: () => void = () => {};
  let escapeTimer: NodeJS.Timeout | undefined;
  let processing = false;
  const queue: TuiEvent[] = [];

  const dimensions = (): { width: number; height: number } => ({
    width: typeof output.columns === 'number' && output.columns > 0 ? output.columns : 80,
    height: typeof output.rows === 'number' && output.rows > 0 ? output.rows : 24,
  });

  const render = (): void => {
    if (closed) return;
    const size = dimensions();
    output.write(app.render(size.width, size.height).output);
  };

  const cleanup = (): void => {
    if (escapeTimer) {
      clearTimeout(escapeTimer);
      escapeTimer = undefined;
    }
    if (typeof input.off === 'function') {
      input.off('data', onData);
      input.off('end', onEnd);
    }
    if (typeof output.off === 'function') output.off('resize', onResize);
    output.write(LEAVE_SCREEN);
    if (setRawMode) setRawMode(wasRaw);
  };

  const finish = (): void => {
    if (closed) return;
    closed = true;
    cleanup();
    resolveDone();
  };

  const drainQueue = async (): Promise<void> => {
    if (processing || closed) return;
    processing = true;
    while (queue.length > 0 && !closed) {
      const event = queue.shift();
      if (!event) continue;
      try {
        const result = await app.handleEvent(event);
        if (result === 'exit') {
          finish();
          return;
        }
        render();
      } catch (error) {
        finish();
        errorOutput.write(`error: ${error instanceof Error ? error.message : String(error)}\n`);
        return;
      }
    }
    processing = false;
  };

  const enqueue = (events: TuiEvent[]): void => {
    if (events.length === 0) return;
    queue.push(...events);
    void drainQueue();
  };

  const onData = (chunk: string | Buffer): void => {
    if (closed) return;
    const text = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    const events = parser.feed(text);
    enqueue(events);
    if (parser.hasPendingEscape()) {
      if (escapeTimer) clearTimeout(escapeTimer);
      escapeTimer = setTimeout(() => {
        escapeTimer = undefined;
        if (!closed) enqueue(parser.flush());
      }, 40);
    }
  };

  const onEnd = (): void => {
    finish();
  };

  const onResize = (): void => {
    render();
  };

  return new Promise<void>((resolve) => {
    resolveDone = resolve;
    input.on('data', onData);
    input.on('end', onEnd);
    if (typeof output.on === 'function') output.on('resize', onResize);
    output.write(ENTER_SCREEN);
    render();
  });
}
