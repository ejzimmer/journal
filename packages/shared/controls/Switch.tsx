import { CSSProperties, useEffect, useRef, useState } from 'react';

import './Switch.css';

type SwitchOrientation = 'horizontal' | 'vertical';

type SwitchProps<T extends string> = {
  options: T[];
  value?: T;
  onChange: (value: T) => void;
  name: string;
  Option?: React.FC<{ value: T }>;
  className?: string;
  label?: string;
  orientation?: SwitchOrientation;
};

export function Switch<T extends string>({
  options,
  value,
  onChange,
  name,
  Option,
  className,
  label,
  orientation = 'horizontal',
}: SwitchProps<T>) {
  const radioGroupRef = useRef<HTMLDivElement>(null);
  const [indicatorPosition, setIndicatorPosition] = useState<CSSProperties>();

  useEffect(() => {
    const radioGroup = radioGroupRef.current;
    if (!radioGroup) {
      return;
    }

    const positionIndicator = () => {
      const checkedOptionLabel = radioGroup
        .querySelector(`input[value="${value}"]`)
        ?.closest('label');
      if (!checkedOptionLabel) {
        return;
      }

      const labelBounds = checkedOptionLabel.getBoundingClientRect();
      const radioGroupBounds = radioGroup.getBoundingClientRect();
      setIndicatorPosition(
        orientation === 'vertical'
          ? {
              top:
                labelBounds.top - radioGroupBounds.top - radioGroup.clientTop,
              height: checkedOptionLabel.clientHeight,
            }
          : {
              left:
                labelBounds.left -
                radioGroupBounds.left -
                radioGroup.clientLeft,
              width: checkedOptionLabel.clientWidth,
            },
      );
    };

    positionIndicator();

    const observer = new ResizeObserver(positionIndicator);
    observer.observe(radioGroup);
    return () => observer.disconnect();
  }, [value, orientation]);

  return (
    <div
      ref={radioGroupRef}
      role="radiogroup"
      aria-label={label}
      aria-orientation={orientation}
      className={`switch ${className ?? ''}`.trim()}
    >
      {options.map((option) => {
        return (
          <label key={option}>
            {Option ? <Option value={option} /> : option}
            <input
              type="radio"
              className="hidden"
              value={option}
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
            />
          </label>
        );
      })}
      {value !== undefined && (
        <div
          className="indicator"
          style={{
            ...indicatorPosition,
            ...getIndicatorCornerRadii({
              isFirst: value === options[0],
              isLast: value === options[options.length - 1],
              orientation,
            }),
          }}
        />
      )}
    </div>
  );
}

type IndicatorCorners = {
  isFirst: boolean;
  isLast: boolean;
  orientation: SwitchOrientation;
};

function getIndicatorCornerRadii({
  isFirst,
  isLast,
  orientation,
}: IndicatorCorners): CSSProperties {
  const startRadius = isFirst ? 'inherit' : undefined;
  const endRadius = isLast ? 'inherit' : undefined;

  return orientation === 'vertical'
    ? {
        borderTopLeftRadius: startRadius,
        borderTopRightRadius: startRadius,
        borderBottomLeftRadius: endRadius,
        borderBottomRightRadius: endRadius,
      }
    : {
        borderTopLeftRadius: startRadius,
        borderBottomLeftRadius: startRadius,
        borderTopRightRadius: endRadius,
        borderBottomRightRadius: endRadius,
      };
}
