import { createInterface } from 'node:readline';
import { errorMessage } from '../lib/errors';
import { runCli, CLI_VERSION, type CliIO } from './run';

/** Split one interactive command line into tokens, respecting single and double quotes. */
export function splitCommandLine(line: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let hasToken = false;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i] as string;
    if (quote !== null) {
      if (char === quote) {
        quote = null;
      } else if (char === '\\' && quote === '"' && i + 1 < line.length) {
        const next = line[i + 1] as string;
        current += next === '"' || next === '\\' ? next : `\\${next}`;
        i += 1;
      } else {
        current += char;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      hasToken = true;
    } else if (char === '\\' && i + 1 < line.length) {
      current += line[i + 1] as string;
      hasToken = true;
      i += 1;
    } else if (/\s/.test(char)) {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
    } else {
      current += char;
      hasToken = true;
    }
  }

  if (quote !== null) throw new Error('Unclosed quote. Close it and try again.');
  if (hasToken) tokens.push(current);
  return tokens;
}

export interface ShellStreams {
  input?: NodeJS.ReadableStream;
  output?: NodeJS.WritableStream;
  error?: NodeJS.WritableStream;
}

/** Interactive shell used when `dtb` runs in a terminal without arguments. */
export async function runShell(streams: ShellStreams = {}): Promise<void> {
  const input = streams.input ?? process.stdin;
  const output = streams.output ?? process.stdout;
  const errorOutput = streams.error ?? process.stderr;
  const io: CliIO = {
    stdout: (text) => {
      output.write(text);
    },
    stderr: (text) => {
      errorOutput.write(text);
    },
  };
  output.write(`Developer Toolbox ${CLI_VERSION} shell\nType a command, for example "json format '{\\"a\\":1}'". Type "help" or "exit".\n\n`);
  const rl = createInterface({
    input,
    output,
    prompt: 'dtb> ',
    terminal: Boolean((input as NodeJS.ReadStream).isTTY),
  });
  rl.prompt();
  for await (const rawLine of rl) {
    const line = rawLine.trim();
    if (line === 'exit' || line === 'quit') break;
    if (line !== '') {
      try {
        await runCli(splitCommandLine(line), io);
      } catch (error) {
        io.stderr(`error: ${errorMessage(error)}\n`);
      }
    }
    rl.prompt();
  }
  rl.close();
}
