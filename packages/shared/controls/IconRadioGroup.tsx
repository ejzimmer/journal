import { ComponentType, useId } from 'react';
import { Tooltip } from './Tooltip';

export type IconRadioOption<T extends string> = {
  value: T;
  label: string;
  Icon: ComponentType;
};

type IconRadioGroupProps<T extends string> = {
  label: string;
  options: readonly IconRadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className: string;
};

export function IconRadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: IconRadioGroupProps<T>) {
  const name = useId();

  return (
    <fieldset className={className} aria-label={label}>
      {options.map((option) => (
        <Tooltip key={option.value} label={option.label}>
          {(triggerProps) => (
            <label {...triggerProps}>
              <input
                type="radio"
                className="hidden"
                name={name}
                value={option.value}
                aria-label={option.label}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
              />
              <option.Icon />
            </label>
          )}
        </Tooltip>
      ))}
    </fieldset>
  );
}
