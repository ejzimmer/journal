import { useEffect } from 'react';
import { useStoredState } from '../storage/useStoredState';
import { PatternPieces } from './PatternPieces';
import { PatternPiece, PatternStepPosition } from './types';

type TrackedPatternPiecesProps = {
  patternId: string;
  pieces: PatternPiece[];
};

const STEP_OFFSETS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

export function TrackedPatternPieces({
  patternId,
  pieces,
}: TrackedPatternPiecesProps) {
  const [storedStep, setCurrentStep] = useStoredState<PatternStepPosition>(
    `writtenPattern:${patternId}:currentStep`,
  );
  const positions = pieces.flatMap(({ key, steps }) =>
    steps.map(({ id }) => ({ piece: key, stepId: id })),
  );
  const currentIndex = Math.max(
    0,
    positions.findIndex(
      ({ piece, stepId }) =>
        piece === storedStep?.piece && stepId === storedStep.stepId,
    ),
  );

  useEffect(() => {
    const moveCurrentStep = (event: KeyboardEvent) => {
      const offset = STEP_OFFSETS[event.key];
      if (offset === undefined) return;

      event.preventDefault();
      const newIndex = Math.min(
        Math.max(currentIndex + offset, 0),
        positions.length - 1,
      );
      setCurrentStep(positions[newIndex]);
    };

    document.addEventListener('keydown', moveCurrentStep);
    return () => document.removeEventListener('keydown', moveCurrentStep);
  });

  return (
    <PatternPieces
      pieces={pieces}
      currentStep={positions[currentIndex]}
      onSelectStep={setCurrentStep}
    />
  );
}
