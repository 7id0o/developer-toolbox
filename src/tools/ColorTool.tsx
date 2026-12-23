import { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { Message } from '../components/Message';
import { ToolHeader } from '../components/ToolHeader';
import { errorMessage } from '../lib/errors';
import { convertColor, type ColorValue } from './color';
import type { ToolProps } from './types';

const DEFAULT_COLOR = '#3b82f6';
const EXAMPLE_COLOR = '#ff6b35';

export function ColorTool({ isFavorite, onToggleFavorite }: ToolProps) {
  const [text, setText] = useState(DEFAULT_COLOR);
  let color: ColorValue | null = null;
  let error = '';
  try {
    color = convertColor(text);
  } catch (err) {
    error = errorMessage(err);
  }

  const reset = () => setText(DEFAULT_COLOR);

  return (
    <section className="tool-page">
      <ToolHeader
        title="Color Converter"
        description="Convert between HEX, RGB and HSL. Pick a color and see a live preview."
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
      <div className="controls">
        <div className="field field-inline">
          <label className="field-label" htmlFor="color-input">
            Color value
          </label>
          <input
            id="color-input"
            className="input mono"
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="#3b82f6, rgb(59, 130, 246) or hsl(217, 91%, 60%)"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <div className="field field-inline">
          <label className="field-label" htmlFor="color-picker">
            Color picker
          </label>
          <input
            id="color-picker"
            className="color-picker"
            type="color"
            value={color ? color.hex : '#000000'}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => setText(EXAMPLE_COLOR)}>
          Example
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
      {error && <Message kind="error">{error}</Message>}
      <div className="color-result">
        <div
          className={`swatch${color ? '' : ' swatch-empty'}`}
          style={color ? { backgroundColor: color.hex } : undefined}
          role="img"
          aria-label={color ? `Color preview ${color.hex}` : 'No valid color preview'}
        />
        {color && (
          <dl className="kv">
            <ColorRow label="HEX" value={color.hex} />
            <ColorRow label="RGB" value={color.rgbString} />
            <ColorRow label="HSL" value={color.hslString} />
          </dl>
        )}
      </div>
    </section>
  );
}

function ColorRow({ label, value }: { label: string; value: string }) {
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
