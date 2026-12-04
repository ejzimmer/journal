import { StepGaugeChoice, StepGaugePicker } from './StepGaugePicker';
import { PatternPieceKey, PatternStep } from './types';

import './PatternStepItem.css';

type PatternStepItemProps = {
  piece: PatternPieceKey;
  step: PatternStep;
  stepGaugeChoice?: StepGaugeChoice;
};

export function PatternStepItem({
  piece,
  step: { key, text, gaugeId },
  stepGaugeChoice,
}: PatternStepItemProps) {
  const canChooseGauge =
    key !== 'leaveNeckLive' &&
    gaugeId !== undefined &&
    stepGaugeChoice !== undefined &&
    stepGaugeChoice.gauges.length > 1;

  return (
    <li>
      <span className="pattern-step">
        {text}
        {canChooseGauge && (
          <StepGaugePicker
            gaugeId={gaugeId}
            gauges={stepGaugeChoice.gauges}
            onChoose={(chosenId) =>
              stepGaugeChoice.onChoose(piece, key, chosenId)
            }
          />
        )}
      </span>
    </li>
  );
}
