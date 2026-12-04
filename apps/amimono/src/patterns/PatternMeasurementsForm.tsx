import { MEASUREMENT_GROUPS, MEASUREMENTS } from './measurements';
import { MeasurementInput } from './MeasurementInput';
import { ResetMeasurementButton } from './ResetMeasurementButton';
import { MeasurementKey } from './types';

import './MeasurementRows.css';

type PatternMeasurementsFormProps = {
  values: Record<MeasurementKey, string>;
  isChanged: (key: MeasurementKey) => boolean;
  onChange: (key: MeasurementKey, value: string) => void;
  onReset: (key: MeasurementKey) => void;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function PatternMeasurementsForm({
  values,
  isChanged,
  onChange,
  onReset,
  onFocusMeasurement,
}: PatternMeasurementsFormProps) {
  return (
    <div className="measurement-rows">
      {MEASUREMENT_GROUPS.map(({ title, keys }) => (
        <section key={title} aria-label={title}>
          <h3 className="measurement-group-title">{title}</h3>
          {keys.map((key) => {
            const { label, unit } = MEASUREMENTS[key];
            const focusMeasurement = () => onFocusMeasurement(key);
            return (
              <div
                key={key}
                className="measurement-row pattern-measurement-row"
              >
                <span className="measurement-label">{label}</span>
                <span className="measurement-value">
                  <MeasurementInput
                    label={label}
                    value={values[key]}
                    isChanged={isChanged(key)}
                    onChange={(value) => onChange(key, value)}
                    onFocus={focusMeasurement}
                  />
                  <span className="unit" aria-hidden="true">
                    {unit}
                  </span>
                </span>
                <span>
                  {isChanged(key) && (
                    <ResetMeasurementButton
                      label={label}
                      onReset={() => onReset(key)}
                      onFocus={focusMeasurement}
                    />
                  )}
                </span>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
