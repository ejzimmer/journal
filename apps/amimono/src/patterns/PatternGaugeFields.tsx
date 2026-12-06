import { FormControl } from 'shared/controls/FormControl';
import { GaugeFields } from '../edit/GaugeFields';
import { PatternGaugeDraft } from './patternDrafts';

import './PatternGaugeFields.css';

type PatternGaugeFieldsProps = {
  gauge: PatternGaugeDraft;
  stitchPatterns: string[];
  hasYarn: boolean;
  onChange: (gauge: PatternGaugeDraft) => void;
  onAdd?: () => void;
};

export function PatternGaugeFields({
  gauge,
  stitchPatterns,
  hasYarn,
  onChange,
  onAdd,
}: PatternGaugeFieldsProps) {
  return (
    <GaugeFields
      gauge={gauge}
      stitchPatterns={stitchPatterns}
      craft="knitting"
      onChange={(gaugeDraft) => onChange({ ...gauge, ...gaugeDraft })}
      onAdd={onAdd}
    >
      {hasYarn && (
        <FormControl
          label="Yarn"
          value={gauge.yarn}
          onChange={(yarn) => onChange({ ...gauge, yarn })}
        />
      )}
    </GaugeFields>
  );
}
