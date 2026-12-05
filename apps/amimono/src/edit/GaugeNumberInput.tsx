import './GaugeNumberInput.css';

const UNFILLED_NUMBER = '??';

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
  step = 'any',
  required,
  onChange,
}: GaugeNumberInputProps) {
  return (
    <span className="gauge-number" data-value={value || UNFILLED_NUMBER}>
      <input
        className="gauge-number-input"
        type="number"
        min="0"
        step={step}
        required={required}
        aria-label={label}
        placeholder={UNFILLED_NUMBER}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  );
}
