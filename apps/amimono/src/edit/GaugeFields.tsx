import './GaugeFields.css';
import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { GaugeSwatch } from '../details/GaugeSwatch';
import { GaugeNumberInput } from './GaugeNumberInput';
import { GaugeDraft } from './projectDraft';
import { StitchPatternPicker } from './StitchPatternPicker';
import { Craft } from '../projects/types';

type GaugeFieldsProps = {
  gauge: GaugeDraft;
  stitchPatterns: string[];
  craft?: Craft;
  onChange: (gauge: GaugeDraft) => void;
  readsAsSentence?: boolean;
  onAdd?: () => void;
};

export function GaugeFields({
  gauge,
  stitchPatterns,
  craft,
  onChange,
  readsAsSentence,
  onAdd,
}: GaugeFieldsProps) {
  return (
    <div
      className={`gauge-fields${readsAsSentence ? ' reads-as-sentence' : ''}`}
    >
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
            value={gauge.needleMm}
            onChange={(needleMm) => onChange({ ...gauge, needleMm })}
          />
          <span aria-hidden="true">mm</span>
        </span>
        {readsAsSentence && <span>in</span>}
        <StitchPatternPicker
          stitchPattern={gauge.stitchPattern}
          stitchPatterns={stitchPatterns}
          craft={craft}
          variant={readsAsSentence ? 'inline' : undefined}
          onChange={(stitchPattern) => onChange({ ...gauge, stitchPattern })}
        />
        {onAdd && (
          <IconButton
            className="round-button add-gauge-button"
            label="Add gauge"
            onClick={onAdd}
          >
            <PlusIcon width="16" strokeWidth="1.5" />
          </IconButton>
        )}
      </div>
    </div>
  );
}
