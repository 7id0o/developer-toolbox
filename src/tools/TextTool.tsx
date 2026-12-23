import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { removeDuplicateLines, sortLines, textStats, toLowerCaseText, toUpperCaseText, trimWhitespace } from './text';
import type { ToolProps } from './types';

const EXAMPLE = ['banana', 'Apple', 'cherry', 'banana', '  date  ', '', 'apple'].join('\n');

interface Transform {
  label: string;
  done: string;
  apply: (input: string) => string;
}

const TRANSFORMS: Transform[] = [
  { label: 'Uppercase', done: 'Converted to uppercase.', apply: toUpperCaseText },
  { label: 'Lowercase', done: 'Converted to lowercase.', apply: toLowerCaseText },
  { label: 'Remove duplicate lines', done: 'Duplicate lines removed.', apply: removeDuplicateLines },
  { label: 'Sort lines (A-Z)', done: 'Lines sorted A to Z.', apply: (input) => sortLines(input, 'asc') },
  { label: 'Trim whitespace', done: 'Whitespace trimmed.', apply: trimWhitespace },
];

export function TextTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const stats = textStats(input);

  const applyTransform = (transform: Transform) => {
    if (input === '') {
      setOutput('');
      setError('Input is empty. Enter some text first.');
      setSuccess('');
      return;
    }
    setOutput(transform.apply(input));
    setError('');
    setSuccess(transform.done);
  };

  const reset = () => {
    setInput('');
    setOutput('');
    setError('');
    setSuccess('');
  };

  const loadExample = () => {
    setInput(EXAMPLE);
    setOutput('');
    setError('');
    setSuccess('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Text Utilities"
        description="Count characters and words, change case, remove duplicate lines, sort lines and trim whitespace."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <TextArea
        id="text-input"
        label="Input text"
        value={input}
        onChange={setInput}
        placeholder="Type or paste text here"
        rows={8}
      />
      <dl className="stats" aria-label="Text statistics">
        <div className="stat">
          <dt>Characters</dt>
          <dd>{stats.characters}</dd>
        </div>
        <div className="stat">
          <dt>No spaces</dt>
          <dd>{stats.charactersNoSpaces}</dd>
        </div>
        <div className="stat">
          <dt>Words</dt>
          <dd>{stats.words}</dd>
        </div>
        <div className="stat">
          <dt>Lines</dt>
          <dd>{stats.lines}</dd>
        </div>
      </dl>
      <div className="btn-row">
        {TRANSFORMS.map((transform, index) => (
          <button
            key={transform.label}
            type="button"
            className={`btn${index === 0 ? ' btn-primary' : ''}`}
            onClick={() => applyTransform(transform)}
          >
            {transform.label}
          </button>
        ))}
        <CopyButton text={output} label="Copy output" disabled={!output} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {success && <Message kind="success">{success}</Message>}
      {output !== '' && <TextArea id="text-output" label="Output" value={output} readOnly rows={8} />}
    </section>
  );
}
