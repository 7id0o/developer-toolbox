import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { diffLines, formatDiffText, summarizeDiff, type DiffOp } from './diff';
import type { ToolProps } from './types';

const EXAMPLE_BEFORE = ['const a = 1;', 'const b = 2;', 'console.log(a + b);'].join('\n');
const EXAMPLE_AFTER = ['const a = 1;', 'const b = 42;', 'console.log(a + b);', "console.log('done');"].join('\n');

export function DiffTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [ops, setOps] = useState<DiffOp[] | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const compare = () => {
    try {
      const result = diffLines(before, after);
      const summary = summarizeDiff(result);
      setOps(result);
      setError('');
      setSuccess(
        summary.added === 0 && summary.removed === 0
          ? 'No differences found.'
          : `Compared: ${summary.added} added, ${summary.removed} removed, ${summary.unchanged} unchanged.`,
      );
    } catch (err) {
      setOps(null);
      setError(errorMessage(err));
      setSuccess('');
    }
  };

  const hasChanges = ops ? ops.some((op) => op.type !== 'equal') : false;

  const reset = () => {
    setBefore('');
    setAfter('');
    setOps(null);
    setError('');
    setSuccess('');
  };

  const loadExample = () => {
    setBefore(EXAMPLE_BEFORE);
    setAfter(EXAMPLE_AFTER);
    setOps(null);
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Text Diff"
        description="Compare two texts line by line. Removed lines are marked with -, added lines with +."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="grid-2">
        <TextArea id="diff-before" label="Original text" value={before} onChange={setBefore} placeholder="Original text" rows={10} />
        <TextArea id="diff-after" label="Changed text" value={after} onChange={setAfter} placeholder="Changed text" rows={10} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={compare}>
          Compare
        </button>
        <CopyButton text={ops ? formatDiffText(ops) : ''} label="Copy diff" disabled={!hasChanges} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {success && <Message kind="success">{success}</Message>}
      {ops && ops.length > 0 && (
        <div className="diff-view mono" role="table" aria-label="Text differences">
          {ops.map((op, index) => (
            <div key={index} className={`diff-line diff-${op.type}`} role="row">
              <span className="diff-gutter" aria-hidden="true">
                {op.type === 'add' ? '+' : op.type === 'remove' ? '-' : ' '}
              </span>
              <span className="diff-num" aria-hidden="true">
                {op.aLine ?? ''}
              </span>
              <span className="diff-num" aria-hidden="true">
                {op.bLine ?? ''}
              </span>
              <span className="diff-text" role="cell">
                <span className="sr-only">
                  {op.type === 'add' ? 'Added: ' : op.type === 'remove' ? 'Removed: ' : 'Unchanged: '}
                </span>
                {op.text === '' ? '\u00a0' : op.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
