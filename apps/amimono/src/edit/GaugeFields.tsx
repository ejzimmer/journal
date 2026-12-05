import './GaugeFields.css';
import { GaugeSwatch } from '../details/GaugeSwatch';
import { GaugeNumberInput } from './GaugeNumberInput';
import { GaugeDraft, isGaugeDraftEmpty } from './projectDraft';
import { StitchPatternPicker } from './StitchPatternPicker';
import { StitchPatternChoices } from '../projects/stitchPatterns';

type GaugeFieldsProps = {
  gauge: GaugeDraft;
  stitchPatternChoices: StitchPatternChoices;
  onChange: (gauge: GaugeDraft) => void;
};

export function GaugeFields({
  gauge,
  stitchPatternChoices,
  onChange,
}: GaugeFieldsProps) {
  return (
    <div className="gauge-fields">
      <GaugeSwatch
        rows={
          <GaugeNumberInput
            label="Rows per 10 cm"
            value={gauge.rows}
            onChange={(rows) => onChange({ ...gauge, rows })}
          />
        }
        stitches={
          <GaugeNumberInput
            label="Stitches per 10 cm"
            value={gauge.stitches}
            onChange={(stitches) => onChange({ ...gauge, stitches })}
          />
        }
      />
      <div className="gauge-details">
        <span className="needle-size">
          <GaugeNumberInput
            label="Needle size in mm"
            step="0.25"
            required={!isGaugeDraftEmpty(gauge)}
            value={gauge.needleMm}
            onChange={(needleMm) => onChange({ ...gauge, needleMm })}
          />
          <span aria-hidden="true">mm</span>
        </span>
        <StitchPatternPicker
          stitchPattern={gauge.stitchPattern}
          stitchPatternChoices={stitchPatternChoices}
          onChange={(stitchPattern) => onChange({ ...gauge, stitchPattern })}
        />
      </div>
    </div>
  );
}
