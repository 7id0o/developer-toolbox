import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { dateDuration, type DurationResult } from './duration';
import type { ToolProps } from './types';

const EXAMPLE_START = '2024-01-01T00:00:00Z';
const EXAMPLE_END = '2024-12-31T12:30:00Z';

export function DurationTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState<DurationResult | null>(null);
  const [error, setError] = useState('');

  const calculate = (nextStart: string, nextEnd: string) => {
    try {
      setResult(dateDuration(nextStart, nextEnd));
      setError('');
    } catch (err) {
      setResult(null);
      setError(errorMessage(err));
    }
  };

  const loadExample = () => {
    setStart(EXAMPLE_START);
    setEnd(EXAMPLE_END);
    calculate(EXAMPLE_START, EXAMPLE_END);
  };

  const reset = () => {
    setStart('');
    setEnd('');
    setResult(null);
    setError('');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Date Duration Calculator"
        description="Find the exact time between two dates. Uses fixed units: 1 day = 24 hours, 1 hour = 60 minutes."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="grid-2">
        <div className="field">
          <label className="field-label" htmlFor="duration-start">
            Start date
          </label>
          <input
            id="duration-start"
            className="input mono"
            type="text"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            placeholder="2024-01-01 or 2024-01-31T12:00:00Z"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="duration-end">
            End date
          </label>
          <input
            id="duration-end"
            className="input mono"
            type="text"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
            placeholder="2024-12-31 or 2024-12-31T12:30:00Z"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => calculate(start, end)}>
          Calculate
        </button>
        <CopyButton
          text={result ? `${result.text}\n${result.iso}` : ''}
          label="Copy result"
          disabled={!result}
        />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      {result && (
        <div className="result-card">
          <Message kind="success">Elapsed time calculated.</Message>
          {result.negative && (
            <Message kind="info">The end date is before the start date. The absolute difference is shown.</Message>
          )}
          <dl className="kv">
            <div className="kv-row">
              <dt>Difference</dt>
              <dd>
                <code className="kv-value">{result.text}</code>
                <CopyButton text={result.text} label="Copy" />
              </dd>
            </div>
            <div className="kv-row">
              <dt>ISO 8601 duration</dt>
              <dd>
                <code className="kv-value">{result.iso}</code>
                <CopyButton text={result.iso} label="Copy" />
              </dd>
            </div>
            <div className="kv-row">
              <dt>From (ISO 8601)</dt>
              <dd>
                <code className="kv-value">{result.from.toISOString()}</code>
              </dd>
            </div>
            <div className="kv-row">
              <dt>To (ISO 8601)</dt>
              <dd>
                <code className="kv-value">{result.to.toISOString()}</code>
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
