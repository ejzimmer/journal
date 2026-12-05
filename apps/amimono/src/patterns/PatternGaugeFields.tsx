import { ReactNode } from 'react';
import { FormControl } from 'shared/controls/FormControl';
import { GaugeFields } from '../edit/GaugeFields';
import { PatternGaugeDraft } from './patternDrafts';

import './PatternGaugeFields.css';

type PatternGaugeFieldsProps = {
  gauge: PatternGaugeDraft;
  stitchPatterns: string[];
  hasYarn: boolean;
  onChange: (gauge: PatternGaugeDraft) => void;
  children?: ReactNode;
};

export function PatternGaugeFields({
  gauge,
  stitchPatterns,
  hasYarn,
  onChange,
  children,
}: PatternGaugeFieldsProps) {
  return (
    <div className="pattern-gauge-fields">
      <GaugeFields
        gauge={gauge}
        stitchPatterns={stitchPatterns}
        craft="knitting"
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
