import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import {
  generateRandomStrings,
  MAX_RANDOM_COUNT,
  MAX_RANDOM_LENGTH,
  MIN_RANDOM_LENGTH,
  type RandomStringOptions,
} from './random';
import type { ToolProps } from './types';

type CategoryKey = 'lowercase' | 'uppercase' | 'numbers' | 'symbols';

const DEFAULT_OPTIONS: RandomStringOptions = {
  length: 32,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
};

const CATEGORY_LABELS: Array<{ key: CategoryKey; label: string }> = [
  { key: 'lowercase', label: 'Lowercase (a-z)' },
  { key: 'uppercase', label: 'Uppercase (A-Z)' },
  { key: 'numbers', label: 'Numbers (0-9)' },
  { key: 'symbols', label: 'Symbols (!@#$…)' },
];

interface RollResult {
  values: string[];
  error: string;
}

function roll(options: RandomStringOptions, rawCount: string): RollResult {
  try {
    const count = rawCount.trim() === '' ? NaN : Number(rawCount);
    return { values: generateRandomStrings(count, options), error: '' };
  } catch (err) {
    return { values: [], error: errorMessage(err) };
  }
}

export function RandomTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [options, setOptions] = useState<RandomStringOptions>(DEFAULT_OPTIONS);
  const [count, setCount] = useState('1');
  const [result, setResult] = useState<RollResult>(() => roll(DEFAULT_OPTIONS, '1'));

  const update = (next: RandomStringOptions, nextCount: string) => {
    setOptions(next);
    setCount(nextCount);
    setResult(roll(next, nextCount));
  };

  const loadExample = () => update({ ...DEFAULT_OPTIONS, length: 24 }, '3');
  const reset = () => update(DEFAULT_OPTIONS, '1');

  return (
    <section className="tool-page">
      <ToolHeader
        title="Random String Generator"
        description="Generate random strings for tokens, IDs and test data with the browser's cryptographically secure random source."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="controls">
        <div className="field field-inline">
          <label className="field-label" htmlFor="random-length">
            Length: <strong>{options.length}</strong>
          </label>
          <input
            id="random-length"
            className="range"
            type="range"
            min={MIN_RANDOM_LENGTH}
            max={MAX_RANDOM_LENGTH}
            value={options.length}
            onChange={(event) => update({ ...options, length: Number(event.target.value) }, count)}
          />
        </div>
        <div className="field field-inline">
          <label className="field-label" htmlFor="random-count">
            Count (1&ndash;{MAX_RANDOM_COUNT})
          </label>
          <input
            id="random-count"
            className="input"
            type="number"
            min={1}
            max={MAX_RANDOM_COUNT}
            step={1}
            value={count}
            onChange={(event) => update(options, event.target.value)}
          />
        </div>
        <fieldset className="checkbox-group">
          <legend className="field-label">Include</legend>
          {CATEGORY_LABELS.map(({ key, label }) => (
            <label key={key} className="checkbox-label">
              <input
                type="checkbox"
                checked={options[key]}
                onChange={(event) => update({ ...options, [key]: event.target.checked }, count)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => setResult(roll(options, count))}>
          Generate
        </button>
        <CopyButton text={result.values.join('\n')} label="Copy all" disabled={result.values.length === 0} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {result.error && <Message kind="error">{result.error}</Message>}
      {result.values.length > 0 && (
        <ol className="uuid-list" aria-label="Generated random strings" aria-live="polite">
          {result.values.map((value, index) => (
            <li key={`${index}-${value}`} className="uuid-item">
              <code className="uuid-value">{value}</code>
              <CopyButton text={value} label="Copy" />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
