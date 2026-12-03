import { useState } from 'react';
import { CalendarIcon } from 'shared/icons/Calendar';

import './LatchButton.css';

type EndDateFieldProps = {
  value: string;
  min: string;
  isRequired: boolean;
  inputClassName: string;
  onChange: (endDate: string) => void;
};

export function EndDateField({
  value,
  min,
  isRequired,
  inputClassName,
  onChange,
}: EndDateFieldProps) {
  const [isAdding, setIsAdding] = useState(false);

  if (!isRequired && !isAdding && value === '') {
    return (
      <button
        type="button"
        className="latch-button"
        aria-label="Add end date"
        onClick={() => setIsAdding(true)}
      >
        <CalendarIcon width="16px" />
      </button>
    );
  }

  return (
    <input
      className={inputClassName}
      type="date"
      aria-label="End date"
      autoFocus={isAdding}
      required={isRequired}
      min={min}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onFocus={() => setIsAdding(true)}
      onBlur={() => setIsAdding(false)}
    />
  );
}
