import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { generatePassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, type PasswordOptions } from './password';
import type { ToolProps } from './types';

type CategoryKey = 'lowercase' | 'uppercase' | 'numbers' | 'symbols';

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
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
  password: string;
  error: string;
}

function roll(options: PasswordOptions): RollResult {
  try {
    return { password: generatePassword(options), error: '' };
  } catch (err) {
    return { password: '', error: errorMessage(err) };
  }
}

export function PasswordTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [result, setResult] = useState<RollResult>(() => roll(DEFAULT_OPTIONS));

  const update = (next: PasswordOptions) => {
    setOptions(next);
    setResult(roll(next));
  };

  const reset = () => update(DEFAULT_OPTIONS);

  const loadExample = () => update({ ...DEFAULT_OPTIONS, length: 24 });

  return (
    <section className="tool-page">
      <ToolHeader
        title="Password Generator"
        description="Generate strong passwords with the browser's cryptographically secure random source."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <Message kind="info">
        Passwords are created locally and never stored or sent anywhere. This page keeps no history.
      </Message>
      <div className="controls">
        <div className="field field-inline">
          <label className="field-label" htmlFor="password-length">
            Length: <strong>{options.length}</strong>
          </label>
          <input
            id="password-length"
            className="range"
            type="range"
            min={MIN_PASSWORD_LENGTH}
            max={MAX_PASSWORD_LENGTH}
            value={options.length}
            onChange={(event) => update({ ...options, length: Number(event.target.value) })}
          />
        </div>
        <fieldset className="checkbox-group">
          <legend className="field-label">Include</legend>
          {CATEGORY_LABELS.map(({ key, label }) => (
            <label key={key} className="checkbox-label">
              <input
                type="checkbox"
                checked={options[key]}
                onChange={(event) => update({ ...options, [key]: event.target.checked })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={() => setResult(roll(options))}>
          Generate
        </button>
        <CopyButton text={result.password} label="Copy password" disabled={!result.password} />
        <button type="button" className="btn" onClick={loadExample}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {result.error && <Message kind="error">{result.error}</Message>}
      {result.password !== '' && (
        <output className="password-output mono" aria-label="Generated password" aria-live="polite">
          {result.password}
        </output>
      )}
    </section>
  );
}
