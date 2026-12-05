import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { PatternGaugeDraft } from './patternDrafts';
import { PatternGaugeFields } from './PatternGaugeFields';
import {
  STOCKING_STITCH,
  StitchPatternChoices,
} from '../projects/stitchPatterns';

import './PatternGaugeList.css';

type PatternGaugeListProps = {
  gauges: PatternGaugeDraft[];
  onChange: (gauge: PatternGaugeDraft) => void;
  onAdd: () => void;
};

export function PatternGaugeList({
  gauges,
  onChange,
  onAdd,
}: PatternGaugeListProps) {
  const stitchPatternChoices: StitchPatternChoices = {
    defaultPattern: STOCKING_STITCH,
    otherPatterns: listStitchPatterns(gauges),
  };

  return (
    <section className="pattern-gauge-list" aria-label="Gauges">
      <h3 className="measurement-group-title">Gauge per 10cm</h3>
      {gauges.map((gauge, index) => (
        <PatternGaugeFields
          key={gauge.id}
          gauge={gauge}
          stitchPatternChoices={stitchPatternChoices}
          hasYarn={index > 0}
          onChange={onChange}
        >
          {index === 0 && (
            <IconButton
              className="round-button add-gauge-button"
              label="Add gauge"
              onClick={onAdd}
            >
              <PlusIcon width="18" />
            </IconButton>
          )}
        </PatternGaugeFields>
      ))}
    </section>
  );
}

function listStitchPatterns(gauges: PatternGaugeDraft[]) {
  const stitchPatterns = gauges.map(({ stitchPattern }) =>
    stitchPattern.trim(),
  );
  return [...new Set(stitchPatterns.filter(Boolean))];
}
