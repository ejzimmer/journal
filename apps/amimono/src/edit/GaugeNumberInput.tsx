type GaugeNumberInputProps = {
  label: string;
  value: string;
  step?: string;
  required?: boolean;
  onChange: (value: string) => void;
};

export function GaugeNumberInput({
  label,
  value,
  step,
  required,
  onChange,
}: GaugeNumberInputProps) {
  return (
    <input
      className="gauge-number"
      type="number"
      min="0"
      step={step}
      required={required}
      aria-label={label}
      placeholder="??"
      value={value}
      style={{ width: `calc(${measureNumberWidth(value)}ch + 8px)` }}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

// A ch is the width of a digit, and a decimal point is about half that.
function measureNumberWidth(value: string) {
  const digitCount = value.replace('.', '').length;
  const pointWidth = value.includes('.') ? 0.5 : 0;
  return Math.max(digitCount + pointWidth, 2);
}
