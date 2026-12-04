import {
  PatternGauge,
  PatternPieceKey,
  PatternStepKey,
  StepGaugeIds,
} from './types';

function listStepGaugeIds(stepGauges: StepGaugeIds = {}) {
  return Object.entries(stepGauges).flatMap(([piece, steps]) =>
    Object.entries(steps ?? {}).map(([step, gaugeId]) => ({
      piece: piece as PatternPieceKey,
      step: step as PatternStepKey,
      gaugeId,
    })),
  );
}

function createStepGaugeIds(entries: ReturnType<typeof listStepGaugeIds>) {
  const stepGauges: StepGaugeIds = {};
  entries.forEach(({ piece, step, gaugeId }) => {
    stepGauges[piece] = { ...stepGauges[piece], [step]: gaugeId };
  });
  return stepGauges;
}

// A step on the first gauge stores nothing, so it follows whichever gauge is
// first.
export function chooseStepGauge(
  stepGauges: StepGaugeIds,
  gauges: PatternGauge[],
  piece: PatternPieceKey,
  step: PatternStepKey,
  gaugeId: string,
) {
  const otherSteps = listStepGaugeIds(stepGauges).filter(
    (entry) => entry.piece !== piece || entry.step !== step,
  );
  return createStepGaugeIds(
    gaugeId === gauges[0]?.id
      ? otherSteps
      : [...otherSteps, { piece, step, gaugeId }],
  );
}

export function removeUnknownGaugeIds(
  stepGauges: StepGaugeIds,
  gauges: PatternGauge[],
) {
  const laterGaugeIds = new Set(gauges.slice(1).map(({ id }) => id));
  return createStepGaugeIds(
    listStepGaugeIds(stepGauges).filter(({ gaugeId }) =>
      laterGaugeIds.has(gaugeId),
    ),
  );
}

export function areStepGaugeIdsEqual(
  first: StepGaugeIds = {},
  second: StepGaugeIds = {},
) {
  const firstEntries = listStepGaugeIds(first);
  return (
    firstEntries.length === listStepGaugeIds(second).length &&
    firstEntries.every(
      ({ piece, step, gaugeId }) => second[piece]?.[step] === gaugeId,
    )
  );
}
