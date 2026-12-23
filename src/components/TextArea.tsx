interface TextAreaProps {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
  mono?: boolean;
  spellCheck?: boolean;
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 8,
  readOnly = false,
  mono = true,
  spellCheck = false,
}: TextAreaProps) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={`textarea${mono ? ' mono' : ''}`}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        placeholder={placeholder}
        rows={rows}
        readOnly={readOnly}
        spellCheck={spellCheck}
        autoCapitalize="off"
        autoCorrect="off"
      />
    </div>
  );
}
