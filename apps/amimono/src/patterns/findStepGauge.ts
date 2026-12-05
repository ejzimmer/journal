import {
  PatternGauge,
  PatternInputs,
  PatternPieceKey,
  PatternStepKey,
} from './types';

export function findStepGauge(
  { gauges, stepGauges }: Pick<PatternInputs, 'gauges' | 'stepGauges'>,
  piece: PatternPieceKey,
  step: PatternStepKey,
): PatternGauge {
  const gaugeId = stepGauges[piece]?.[step];
  return gauges.find(({ id }) => id === gaugeId) ?? gauges[0];
}
