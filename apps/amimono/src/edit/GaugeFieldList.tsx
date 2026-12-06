import './GaugeFieldList.css';
import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { GaugeFields } from './GaugeFields';
import { createGaugeDraft, GaugeDraft } from './projectDraft';
import { Craft } from '../projects/types';

type GaugeFieldListProps = {
  gauges: GaugeDraft[];
  stitchPatterns: string[];
  craft?: Craft;
  onChange: (gauges: GaugeDraft[]) => void;
};

export function GaugeFieldList({
  gauges,
  stitchPatterns,
  craft,
  onChange,
}: GaugeFieldListProps) {
  const updateGauge = (updatedGauge: GaugeDraft) =>
    onChange(
      gauges.map((gauge) =>
        gauge.id === updatedGauge.id ? updatedGauge : gauge,
      ),
    );

  const lastGauge = gauges.at(-1);

  return (
    <div className="gauge-field-list" role="group" aria-label="Gauge">
      {gauges.map((gauge) => (
        <GaugeFields
          key={gauge.id}
          gauge={gauge}
          stitchPatterns={stitchPatterns}
          craft={craft}
          onChange={updateGauge}
          readsAsSentence
        >
          {gauge === lastGauge && (
            <IconButton
              className="round-button add-gauge-button"
              label="Add gauge"
              onClick={() => onChange([...gauges, createGaugeDraft()])}
            >
              <PlusIcon width="16" strokeWidth="1.5" />
            </IconButton>
          )}
        </GaugeFields>
      ))}
    </div>
  );
}
