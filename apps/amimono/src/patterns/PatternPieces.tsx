import { PatternPiece } from './types';

import './PatternPieces.css';

type PatternPiecesProps = {
  pieces: PatternPiece[];
};

export function PatternPieces({ pieces }: PatternPiecesProps) {
  return (
    <section className="pattern-pieces" aria-label="Written pattern">
      {pieces.map(({ name, steps }) => (
        <section key={name} className="pattern-piece" aria-label={name}>
          <h3>{name}</h3>
          <ol>
            {steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}
