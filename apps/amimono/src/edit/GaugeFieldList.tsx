import './GaugeFieldList.css';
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
          variant="inline"
          onAdd={
            gauge === lastGauge
              ? () => onChange([...gauges, createGaugeDraft()])
              : undefined
          }
        />
      ))}
    </div>
  );
}
