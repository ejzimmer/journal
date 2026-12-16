import { PatternStep } from './types';

export type StepPosition = { stepIndex: number; row: number };

export function moveToNextRow(
  position: StepPosition,
  steps: PatternStep[],
): StepPosition {
  const step = steps[position.stepIndex];
  if (position.row < step.lastRow) {
    return { ...position, row: position.row + 1 };
  }
  const nextStep = steps[position.stepIndex + 1];
  return nextStep
    ? { stepIndex: position.stepIndex + 1, row: nextStep.firstRow }
    : position;
}

export function moveToPreviousRow(
  position: StepPosition,
  steps: PatternStep[],
): StepPosition {
  const step = steps[position.stepIndex];
  if (position.row > step.firstRow) {
    return { ...position, row: position.row - 1 };
  }
  const previousStep = steps[position.stepIndex - 1];
  return previousStep
    ? { stepIndex: position.stepIndex - 1, row: previousStep.lastRow }
    : position;
}
