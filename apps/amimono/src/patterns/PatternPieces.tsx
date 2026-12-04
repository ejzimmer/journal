import { PatternStepItem } from './PatternStepItem';
import { StepGaugeChoice } from './StepGaugePicker';
import { PatternPiece } from './types';

import './PatternPieces.css';

type PatternPiecesProps = {
  pieces: PatternPiece[];
  stepGaugeChoice?: StepGaugeChoice;
};

export function PatternPieces({ pieces, stepGaugeChoice }: PatternPiecesProps) {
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
              />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}
