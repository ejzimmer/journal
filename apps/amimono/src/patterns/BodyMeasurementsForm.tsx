import { BodyMeasurementsDraft } from './patternDrafts';
import { BODY_MEASUREMENT_KEYS, MEASUREMENTS } from './measurements';
import { MeasurementInput } from './MeasurementInput';
import { MeasurementKey } from './types';

import './MeasurementRows.css';

type BodyMeasurementsFormProps = {
  draft: BodyMeasurementsDraft;
  onChange: (draft: BodyMeasurementsDraft) => void;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function BodyMeasurementsForm({
  draft,
  onChange,
  onFocusMeasurement,
}: BodyMeasurementsFormProps) {
  return (
    <div className="measurement-rows">
      {BODY_MEASUREMENT_KEYS.map((key) => (
        <div key={key} className="measurement-row body-measurement-row">
          <span className="measurement-label">{MEASUREMENTS[key].label}</span>
          <span className="measurement-value">
            <MeasurementInput
              label={MEASUREMENTS[key].label}
              value={draft[key]}
              onChange={(cm) => onChange({ ...draft, [key]: cm })}
              onFocus={() => onFocusMeasurement(key)}
            />
            <span className="unit" aria-hidden="true">
              cm
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
