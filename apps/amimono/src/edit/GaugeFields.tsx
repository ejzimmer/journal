import './GaugeFields.css';
import { FormControl } from 'shared/controls/FormControl';
import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { GaugeSwatch } from '../details/GaugeSwatch';
import { GaugeNumberInput } from './GaugeNumberInput';
import { GaugeDraft } from './projectDraft';
import { StitchPatternPicker } from './StitchPatternPicker';
import { Craft } from '../projects/types';

type GaugeFieldsProps<Gauge extends GaugeDraft & { yarn?: string }> = {
  gauge: Gauge;
  stitchPatterns: string[];
  craft?: Craft;
  onChange: (gauge: Gauge) => void;
  showYarnInput?: boolean;
  onAdd?: () => void;
};

export function GaugeFields<Gauge extends GaugeDraft & { yarn?: string }>({
  gauge,
  stitchPatterns,
  craft,
  onChange,
  showYarnInput,
  onAdd,
}: GaugeFieldsProps<Gauge>) {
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
            value={gauge.needleMm}
            onChange={(needleMm) => onChange({ ...gauge, needleMm })}
          />
          <span aria-hidden="true">mm</span>
        </span>
        <span>in</span>
        <StitchPatternPicker
          stitchPattern={gauge.stitchPattern}
          stitchPatterns={stitchPatterns}
          craft={craft}
          onChange={(stitchPattern) => onChange({ ...gauge, stitchPattern })}
        />
        {showYarnInput && (
          <FormControl
            label="Yarn"
            value={gauge.yarn ?? ''}
            onChange={(yarn) => onChange({ ...gauge, yarn })}
          />
        )}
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
