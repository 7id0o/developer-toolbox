import { runCli, type CliIO } from './run';
import { runShell } from './shell';
import { runTui } from './tui/run';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const interactive =
    argv.length === 0 && Boolean(process.stdin.isTTY) && Boolean(process.stdout.isTTY) && process.env.DTB_NO_SHELL !== '1';
  if (interactive) {
    await runTui();
    return;
  }
  if (argv[0] === 'shell') {
    await runShell();
    return;
  }
  const io: CliIO = {
    stdout: (text) => {
      process.stdout.write(text);
    },
    stderr: (text) => {
      process.stderr.write(text);
    },
    readStdin,
  };
  process.exitCode = await runCli(argv, io);
}

main().catch((error: unknown) => {
  process.stderr.write(`error: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
