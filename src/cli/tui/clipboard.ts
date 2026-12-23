import { spawnSync } from 'node:child_process';

interface ClipboardCommand {
  command: string;
  args: string[];
}

function clipboardCommands(): ClipboardCommand[] {
  if (process.platform === 'win32') return [{ command: 'clip', args: [] }];
  if (process.platform === 'darwin') return [{ command: 'pbcopy', args: [] }];
  return [
    { command: 'wl-copy', args: [] },
    { command: 'xclip', args: ['-selection', 'clipboard'] },
    { command: 'xsel', args: ['--clipboard', '--input'] },
  ];
}

/** Copy text with the operating system clipboard helper. Returns false if none is available. */
export function copyToClipboard(text: string): boolean {
  for (const { command, args } of clipboardCommands()) {
    try {
      const result = spawnSync(command, args, { input: text, windowsHide: true, timeout: 1500 });
      if (result.status === 0) return true;
    } catch {
      // Try the next clipboard helper.
    }
  }
  return false;
}
