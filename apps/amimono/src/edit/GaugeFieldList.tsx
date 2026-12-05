import { useId } from 'react';

import './GaugeFieldList.css';
import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { GaugeFields } from './GaugeFields';
import { createGaugeDraft, GaugeDraft } from './projectDraft';
import { StitchPatternChoices } from '../projects/stitchPatterns';

type GaugeFieldListProps = {
  gauges: GaugeDraft[];
  stitchPatternChoices: StitchPatternChoices;
  onChange: (gauges: GaugeDraft[]) => void;
};

export function GaugeFieldList({
  gauges,
  stitchPatternChoices,
  onChange,
}: GaugeFieldListProps) {
  const labelId = useId();

  const updateGauge = (updatedGauge: GaugeDraft) =>
    onChange(
      gauges.map((gauge) =>
        gauge.id === updatedGauge.id ? updatedGauge : gauge,
      ),
    );

  return (
    <div className="gauge-field-list" role="group" aria-labelledby={labelId}>
      <span id={labelId} className="gauge-label">
        Gauge
      </span>
      {gauges.map((gauge) => (
        <GaugeFields
          key={gauge.id}
          gauge={gauge}
          stitchPatternChoices={stitchPatternChoices}
          onChange={updateGauge}
        />
      ))}
      <IconButton
        className="round-button add-button"
        label="Add gauge"
        onClick={() => onChange([...gauges, createGaugeDraft()])}
      >
        <PlusIcon width="18" />
      </IconButton>
    </div>
  );
}
