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
      style={{ width: `calc(${Math.max(value.length, 2)}ch + 8px)` }}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
