import { PatternStepItem } from './PatternStepItem';
import { StepGaugeChoice } from './StepGaugePicker';
import { PatternPiece, PatternStepPosition } from './types';

import './PatternPieces.css';

type PatternPiecesProps = {
  pieces: PatternPiece[];
  stepGaugeChoice?: StepGaugeChoice;
  currentStep?: PatternStepPosition;
  onSelectStep?: (position: PatternStepPosition) => void;
};

export function PatternPieces({
  pieces,
  stepGaugeChoice,
  currentStep,
  onSelectStep,
}: PatternPiecesProps) {
  return (
    <section className="pattern-pieces" aria-label="Written pattern">
      {pieces.map(({ key, name, steps }) => (
        <section key={key} className="pattern-piece" aria-label={name}>
          <h3>{name}</h3>
          <ol>
            {steps.map((step) => (
              <PatternStepItem
                key={step.key}
                piece={key}
                step={step}
                stepGaugeChoice={stepGaugeChoice}
                isCurrent={
                  currentStep?.piece === key && currentStep.step === step.key
                }
                onSelect={
                  onSelectStep &&
                  (() => onSelectStep({ piece: key, step: step.key }))
                }
              />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}
