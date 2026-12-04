import { FormControl } from 'shared/controls/FormControl';
import { GaugeFields } from '../edit/GaugeFields';
import { JumperGaugeDraft } from './jumperDrafts';

import './PatternGaugeFields.css';

type PatternGaugeFieldsProps = {
  label: string;
  gauge: JumperGaugeDraft;
  onChange: (gauge: JumperGaugeDraft) => void;
};

export function PatternGaugeFields({
  label,
  gauge,
  onChange,
}: PatternGaugeFieldsProps) {
  return (
    <fieldset className="pattern-gauge-fields">
      <legend>{label}</legend>
      <FormControl
        label={`${label} yarn`}
        hideLabel
        value={gauge.yarn}
        onChange={(yarn) => onChange({ ...gauge, yarn })}
      />
      <GaugeFields
        gauge={gauge}
        stitchPatterns={[]}
        onChange={(gaugeDraft) => onChange({ ...gauge, ...gaugeDraft })}
      />
    </fieldset>
  );
}
