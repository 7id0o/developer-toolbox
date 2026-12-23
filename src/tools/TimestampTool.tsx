import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { TextArea } from '../components/TextArea';
import { ToolHeader } from '../components/ToolHeader';
import { dateToTimestamp, nowDetails, timestampToDate, type TimestampDetails } from './timestamp';
import { errorMessage } from '../lib/errors';
import type { ToolProps } from './types';

interface ParsedResult {
  details: TimestampDetails;
  parsedAs: string;
}

const NUMERIC = /^-?\d+(\.\d+)?$/;

export function TimestampTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ParsedResult | null>(null);
  const [error, setError] = useState('');

  const convert = (value: string) => {
    const trimmed = value.trim();
    if (trimmed === '') {
      setError('Input is empty. Enter a Unix timestamp or a date.');
      setResult(null);
      return;
    }
    try {
      if (NUMERIC.test(trimmed)) {
        const details = timestampToDate(trimmed);
        setResult({ details, parsedAs: `Unix timestamp (${details.unit})` });
      } else {
        const details = dateToTimestamp(trimmed);
        setResult({ details, parsedAs: 'Date string' });
      }
      setError('');
    } catch (err) {
      setError(errorMessage(err));
      setResult(null);
    }
  };

  const useNow = () => {
    const details = nowDetails();
    setInput(String(details.unixSeconds));
    setResult({ details, parsedAs: 'Unix timestamp (seconds)' });
    setError('');
  };

  const reset = () => {
    setInput('');
    setResult(null);
    setError('');
  };

  const loadExample = () => {
    setInput('1700000000');
    convert('1700000000');
  };

  return (
    <section className="tool-page">
      <ToolHeader
        title="Timestamp Converter"
        description="Convert Unix timestamps to dates, and dates to Unix timestamps. Values below 100,000,000,000 are read as seconds; larger values as milliseconds."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <TextArea
        id="timestamp-input"
        label="Unix timestamp or date"
        value={input}
        onChange={setInput}
        placeholder="1700000000 or 2024-01-31T12:00:00Z"
        rows={2}
        mono
      />
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => convert(input)}>
          Convert
        </button>
        <button type="button" className="btn" onClick={useNow}>
          Use current time
        </button>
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
          <Message kind="success">Converted successfully.</Message>
          <dl className="kv">
            <div className="kv-row">
              <dt>Parsed as</dt>
              <dd>{result.parsedAs}</dd>
            </div>
            <ResultRow label="ISO 8601 (UTC)" value={result.details.iso} />
            <ResultRow label="UTC" value={result.details.utc} />
            <ResultRow label="Local time" value={result.details.local} />
            <ResultRow label="Unix seconds" value={String(result.details.unixSeconds)} />
            <ResultRow label="Unix milliseconds" value={String(result.details.unixMilliseconds)} />
          </dl>
        </div>
      )}
    </section>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="kv-row">
      <dt>{label}</dt>
      <dd>
        <code className="kv-value">{value}</code>
        <CopyButton text={value} label="Copy" />
      </dd>
    </div>
  );
}
