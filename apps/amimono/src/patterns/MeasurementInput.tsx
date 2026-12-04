import { FormControl } from 'shared/controls/FormControl';

import './MeasurementInput.css';

type MeasurementInputProps = {
  label: string;
  value: string;
  isChanged?: boolean;
  onChange: (value: string) => void;
  onFocus: () => void;
  onBlur?: () => void;
};

export function MeasurementInput({
  label,
  value,
  isChanged,
  onChange,
  onFocus,
  onBlur,
}: MeasurementInputProps) {
  return (
    <FormControl
      label={label}
      hideLabel
      type="number"
      min="0"
      step="any"
      inputClass={`measurement-input ${isChanged ? 'changed' : ''}`}
      value={value}
      onChange={onChange}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  );
}
