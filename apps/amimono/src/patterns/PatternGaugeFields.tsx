import { ReactNode } from 'react';
import { FormControl } from 'shared/controls/FormControl';
import { GaugeFields } from '../edit/GaugeFields';
import { PatternGaugeDraft } from './patternDrafts';
import { StitchPatternChoices } from '../projects/stitchPatterns';

import './PatternGaugeFields.css';

type PatternGaugeFieldsProps = {
  gauge: PatternGaugeDraft;
  stitchPatternChoices: StitchPatternChoices;
  hasYarn: boolean;
  onChange: (gauge: PatternGaugeDraft) => void;
  children?: ReactNode;
};

export function PatternGaugeFields({
  gauge,
  stitchPatternChoices,
  hasYarn,
  onChange,
  children,
}: PatternGaugeFieldsProps) {
  return (
    <div className="pattern-gauge-fields">
      <GaugeFields
        gauge={gauge}
        stitchPatternChoices={stitchPatternChoices}
        onChange={(gaugeDraft) => onChange({ ...gauge, ...gaugeDraft })}
      />
      {hasYarn && (
        <FormControl
          label="Yarn"
          value={gauge.yarn}
          onChange={(yarn) => onChange({ ...gauge, yarn })}
        />
      )}
      {children}
    </div>
  );
}
