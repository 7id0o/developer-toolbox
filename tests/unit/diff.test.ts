import { describe, expect, it } from 'vitest';
import { diffLines, formatDiffText, summarizeDiff } from '../../src/tools/diff';

describe('diffLines', () => {
  it('returns only equal ops for identical input', () => {
    const ops = diffLines('a\nb', 'a\nb');
    expect(ops).toEqual([
      { type: 'equal', text: 'a', aLine: 1, bLine: 1 },
      { type: 'equal', text: 'b', aLine: 2, bLine: 2 },
    ]);
  });

  it('detects added lines', () => {
    const ops = diffLines('a\nb', 'a\nb\nc');
    expect(summarizeDiff(ops)).toEqual({ added: 1, removed: 0, unchanged: 2 });
    expect(ops[2]).toEqual({ type: 'add', text: 'c', bLine: 3 });
  });

  it('detects removed and changed lines', () => {
    const ops = diffLines('a\nb\nc', 'a\nc\nd');
    expect(ops).toEqual([
      { type: 'equal', text: 'a', aLine: 1, bLine: 1 },
      { type: 'remove', text: 'b', aLine: 2 },
      { type: 'equal', text: 'c', aLine: 3, bLine: 2 },
      { type: 'add', text: 'd', bLine: 3 },
    ]);
    expect(summarizeDiff(ops)).toEqual({ added: 1, removed: 1, unchanged: 2 });
  });

  it('handles empty inputs', () => {
    expect(diffLines('', '')).toEqual([]);
    expect(diffLines('', 'x')).toEqual([{ type: 'add', text: 'x', bLine: 1 }]);
    expect(diffLines('x', '')).toEqual([{ type: 'remove', text: 'x', aLine: 1 }]);
  });

  it('handles blank lines, Unicode and CRLF normalization', () => {
    const ops = diffLines('a\r\n\r\nb', 'a\n\nb');
    expect(summarizeDiff(ops)).toEqual({ added: 0, removed: 0, unchanged: 3 });
    const unicode = diffLines('héllo 👋', 'héllo 🌍');
    expect(summarizeDiff(unicode)).toEqual({ added: 1, removed: 1, unchanged: 0 });
  });

  it('treats duplicate lines correctly', () => {
    const ops = diffLines('a\na\na', 'a\na');
    expect(summarizeDiff(ops)).toEqual({ added: 0, removed: 1, unchanged: 2 });
  });

  it('rejects inputs that are too large', () => {
    const big = Array.from({ length: 2001 }, (_, i) => `line ${i}`).join('\n');
    expect(() => diffLines(big, big)).toThrow(/too large/);
    const small = Array.from({ length: 50 }, (_, i) => `line ${i}`).join('\n');
    expect(diffLines(small, small)).toHaveLength(50);
  });
});

describe('formatDiffText', () => {
  it('marks additions, removals and unchanged lines', () => {
    const text = formatDiffText(diffLines('a\nb', 'a\nc'));
    expect(text).toBe('  a\n- b\n+ c');
  });
});
