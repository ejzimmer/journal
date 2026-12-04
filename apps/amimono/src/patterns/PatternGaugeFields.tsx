import { FormControl } from 'shared/controls/FormControl';
import { GaugeFields } from '../edit/GaugeFields';
import { PatternGaugeDraft } from './patternDrafts';

import './PatternGaugeFields.css';

type PatternGaugeFieldsProps = {
  label: string;
  gauge: PatternGaugeDraft;
  onChange: (gauge: PatternGaugeDraft) => void;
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
