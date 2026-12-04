import { useState } from 'react';
import { BlockMeasurementDraft } from './patternDrafts';
import { isEasedMeasurement, MEASUREMENTS } from './measurements';
import { MeasurementInput } from './MeasurementInput';
import { ResetMeasurementButton } from './ResetMeasurementButton';
import { MeasurementKey } from './types';
import { BlockRowState } from './useBlockEditor';

type BlockMeasurementRowProps = {
  measurementKey: MeasurementKey;
  bodyCm?: number;
  row: BlockRowState;
  onChange: (draft: BlockMeasurementDraft) => void;
  onReset: () => void;
  onFocus: () => void;
};

export function BlockMeasurementRow({
  measurementKey,
  bodyCm,
  row,
  onChange,
  onReset,
  onFocus,
}: BlockMeasurementRowProps) {
  const { label, unit } = MEASUREMENTS[measurementKey];
  const isEased = isEasedMeasurement(measurementKey);
  // An empty total falls back to body + ease, so while the total is being
  // typed over it shows what was typed rather than snapping back.
  const [typedTotal, setTypedTotal] = useState<string>();

  return (
    <div className="measurement-row block-measurement-row">
      <span className="measurement-label">{label}</span>
      <span className="body-cm">{isEased ? (bodyCm ?? '–') : ''}</span>
      <span className="measurement-value">
        {isEased && (
          <>
            <span className="unit" aria-hidden="true">
              +
            </span>
            <MeasurementInput
              label={`${label} ease`}
              value={row.draft.easeCm}
              isChanged={row.isEaseChanged}
              onChange={(easeCm) => onChange({ ...row.draft, easeCm })}
              onFocus={onFocus}
            />
          </>
        )}
      </span>
      <span className="measurement-value">
        <MeasurementInput
          label={label}
          value={typedTotal ?? row.displayedTotal}
          isChanged={row.isTotalChanged}
          onChange={(totalCm) => {
            setTypedTotal(totalCm);
            onChange({ ...row.draft, totalCm });
          }}
          onFocus={onFocus}
          onBlur={() => setTypedTotal(undefined)}
        />
        <span className="unit" aria-hidden="true">
          {unit}
        </span>
      </span>
      <span>
        {(row.isEaseChanged || row.isTotalChanged) && (
          <ResetMeasurementButton
            label={label}
            onReset={onReset}
            onFocus={onFocus}
          />
        )}
      </span>
    </div>
  );
}
