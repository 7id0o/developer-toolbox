export type DiffOp =
  | { type: 'equal' | 'add' | 'remove'; text: string; aLine?: number; bLine?: number };

export interface DiffSummary {
  added: number;
  removed: number;
  unchanged: number;
}

const MAX_DIFF_CELLS = 4_000_000;

function split(input: string): string[] {
  return input === '' ? [] : input.replace(/\r\n?/g, '\n').split('\n');
}

/**
 * Line-based diff using the longest common subsequence.
 * Throws when the inputs are too large for an exact comparison.
 */
export function diffLines(before: string, after: string): DiffOp[] {
  const a = split(before);
  const b = split(after);
  if ((a.length + 1) * (b.length + 1) > MAX_DIFF_CELLS) {
    throw new Error('Inputs are too large to compare. Use fewer than about 2,000 lines per side.');
  }
  const n = a.length;
  const m = b.length;
  const width = m + 1;
  // lcs[i * width + j] = LCS length of a[i..] and b[j..]
  const lcs = new Uint32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        lcs[i * width + j] = (lcs[(i + 1) * width + j + 1] ?? 0) + 1;
      } else {
        const down = lcs[(i + 1) * width + j] ?? 0;
        const right = lcs[i * width + j + 1] ?? 0;
        lcs[i * width + j] = Math.max(down, right);
      }
    }
  }
  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: 'equal', text: a[i] as string, aLine: i + 1, bLine: j + 1 });
      i += 1;
      j += 1;
    } else if ((lcs[(i + 1) * width + j] ?? 0) >= (lcs[i * width + j + 1] ?? 0)) {
      ops.push({ type: 'remove', text: a[i] as string, aLine: i + 1 });
      i += 1;
    } else {
      ops.push({ type: 'add', text: b[j] as string, bLine: j + 1 });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: 'remove', text: a[i] as string, aLine: i + 1 });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: 'add', text: b[j] as string, bLine: j + 1 });
    j += 1;
  }
  return ops;
}

export function summarizeDiff(ops: DiffOp[]): DiffSummary {
  const summary: DiffSummary = { added: 0, removed: 0, unchanged: 0 };
  for (const op of ops) {
    if (op.type === 'add') summary.added += 1;
    else if (op.type === 'remove') summary.removed += 1;
    else summary.unchanged += 1;
  }
  return summary;
}

/** Plain-text readable diff with +/- markers. */
export function formatDiffText(ops: DiffOp[]): string {
  return ops
    .map((op) => `${op.type === 'add' ? '+' : op.type === 'remove' ? '-' : ' '} ${op.text}`)
    .join('\n');
}
