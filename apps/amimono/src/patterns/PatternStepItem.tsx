import { useEffect, useRef } from 'react';
import { StepGaugeChoice, StepGaugePicker } from './StepGaugePicker';
import { PatternPieceKey, PatternStep } from './types';

import './PatternStepItem.css';

type PatternStepItemProps = {
  piece: PatternPieceKey;
  step: PatternStep;
  stepGaugeChoice?: StepGaugeChoice;
  isCurrent?: boolean;
  onSelect?: () => void;
};

export function PatternStepItem({
  piece,
  step: { key, text, gaugeId, stitchCount },
  stepGaugeChoice,
  isCurrent = false,
  onSelect,
}: PatternStepItemProps) {
  const itemRef = useRef<HTMLLIElement>(null);
  const canChooseGauge =
    gaugeId !== undefined &&
    stepGaugeChoice !== undefined &&
    stepGaugeChoice.gauges.length > 1;

  useEffect(() => {
    if (isCurrent) {
      itemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isCurrent]);

  const classNames = [
    onSelect && 'selectable-step',
    isCurrent && 'current-step',
  ].filter(Boolean);

  return (
    <li
      ref={itemRef}
      className={classNames.join(' ') || undefined}
      aria-current={isCurrent ? 'step' : undefined}
      onClick={onSelect}
    >
      <span className="pattern-step">
        {text}
        {stitchCount !== undefined && (
          <span className="stitch-count"> ({stitchCount} sts)</span>
        )}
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
