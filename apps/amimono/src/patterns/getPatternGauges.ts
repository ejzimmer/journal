import { PatternGauge } from './types';

export function getPatternGauges(gauges?: Record<string, PatternGauge>) {
  return Object.values(gauges ?? {}).sort(
    (first, second) => first.position - second.position,
  );
}
