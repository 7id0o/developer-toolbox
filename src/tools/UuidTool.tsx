import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { generateUuids, MAX_UUID_COUNT } from './uuid';
import type { ToolProps } from './types';

const DEFAULT_COUNT = '5';

export function UuidTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [uuids, setUuids] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const generate = (rawCount: string) => {
    try {
      const value = rawCount.trim() === '' ? NaN : Number(rawCount);
      const list = generateUuids(value);
      setUuids(list);
      setError('');
      setSuccess(`Generated ${list.length} UUID v4 value${list.length === 1 ? '' : 's'}.`);
    } catch (err) {
      setUuids([]);
      setError(errorMessage(err));
      setSuccess('');
    }
  };

  const reset = () => {
    setCount(DEFAULT_COUNT);
    setUuids([]);
    setError('');
    setSuccess('');
  };

  const loadExample = () => {
    setCount('5');
    generate('5');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="UUID Generator"
        description="Generate random UUID v4 values with the browser's cryptographic random source."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="controls">
        <div className="field field-inline">
          <label className="field-label" htmlFor="uuid-count">
            Count (1&ndash;{MAX_UUID_COUNT})
          </label>
          <input
            id="uuid-count"
            className="input"
            type="number"
            min={1}
            max={MAX_UUID_COUNT}
            step={1}
            value={count}
            onChange={(event) => setCount(event.target.value)}
          />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => generate(count)}>
          Generate
        </button>
        <CopyButton text={uuids.join('\n')} label="Copy all" disabled={uuids.length === 0} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {success && <Message kind="success">{success}</Message>}
      {uuids.length > 0 && (
        <ol className="uuid-list" aria-label="Generated UUIDs">
          {uuids.map((uuid) => (
            <li key={uuid} className="uuid-item">
              <code className="uuid-value">{uuid}</code>
              <CopyButton text={uuid} label="Copy" />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
