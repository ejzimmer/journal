import { PatternGaugeDraft } from './patternDrafts';
import { GaugeFields } from '../edit/GaugeFields';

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
  const stitchPatterns = getStitchPatterns(gauges);

  return (
    <section className="pattern-gauge-list" aria-label="Gauges">
      <h3 className="measurement-group-title">Gauge per 10cm</h3>
      {gauges.map((gauge, index) => (
        <GaugeFields
          key={gauge.id}
          gauge={gauge}
          stitchPatterns={stitchPatterns}
          craft="knitting"
          showYarnInput={index > 0}
          onChange={onChange}
          onAdd={index === gauges.length - 1 ? onAdd : undefined}
        />
      ))}
    </section>
  );
}

function getStitchPatterns(gauges: PatternGaugeDraft[]) {
  const stitchPatterns = gauges.map(({ stitchPattern }) =>
    stitchPattern.trim(),
  );
  return [...new Set(stitchPatterns.filter(Boolean))];
}
