import { BlockMeasurementDraft } from './patternDrafts';
import { isBodyMeasurement, MEASUREMENT_GROUPS } from './measurements';
import { BlockMeasurementRow } from './BlockMeasurementRow';
import { BodyMeasurements, MeasurementKey } from './types';
import { BlockRowState } from './useBlockEditor';

import './MeasurementRows.css';

type BlockMeasurementsFormProps = {
  bodyMeasurements?: BodyMeasurements;
  describeRow: (key: MeasurementKey) => BlockRowState;
  onChangeRow: (key: MeasurementKey, draft: BlockMeasurementDraft) => void;
  onResetRow: (key: MeasurementKey) => void;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function BlockMeasurementsForm({
  bodyMeasurements,
  describeRow,
  onChangeRow,
  onResetRow,
  onFocusMeasurement,
}: BlockMeasurementsFormProps) {
  return (
    <div className="measurement-rows">
      <div
        className="measurement-row block-measurement-row block-column-headings"
        aria-hidden="true"
      >
        <span />
        <span>Body</span>
        <span>Ease</span>
        <span>Total</span>
        <span />
      </div>
      {MEASUREMENT_GROUPS.map(({ title, keys }) => (
        <section key={title} aria-label={title}>
          <h3 className="measurement-group-title">{title}</h3>
          {keys.map((key) => (
            <BlockMeasurementRow
              key={key}
              measurementKey={key}
              bodyCm={
                isBodyMeasurement(key)
                  ? bodyMeasurements?.measurements?.[key]
                  : undefined
              }
              row={describeRow(key)}
              onChange={(draft) => onChangeRow(key, draft)}
              onReset={() => onResetRow(key)}
              onFocus={() => onFocusMeasurement(key)}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
