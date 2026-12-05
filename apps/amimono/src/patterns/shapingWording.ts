import { ShapingRate } from './shaping';

const ORDINAL_SUFFIXES: Record<Intl.LDMLPluralRule, string> = {
  zero: 'th',
  one: 'st',
  two: 'nd',
  few: 'rd',
  many: 'th',
  other: 'th',
};
const ordinalRules = new Intl.PluralRules('en', { type: 'ordinal' });

function formatRowInterval(interval: number) {
  if (interval === 1) return 'every row';
  return `every ${interval}${ORDINAL_SUFFIXES[ordinalRules.select(interval)]} row`;
}

export function formatTimes(count: number) {
  return count === 1 ? 'once' : `${count} times`;
}

export function describeShapingRates(rates: ShapingRate[]) {
  return rates
    .map(
      ({ interval, count }) =>
        `${formatRowInterval(interval)} ${formatTimes(count)}`,
    )
    .join(', then ');
}

export type Edge = 'right' | 'left';
type Shaping = 'increase' | 'decrease';

const LEANS: Record<Shaping, Record<Edge, string>> = {
  decrease: { right: 'left-leaning', left: 'right-leaning' },
  increase: { right: 'right-leaning', left: 'left-leaning' },
};

export const BOTH_EDGES: Edge[] = ['right', 'left'];

export function describeEdgeShaping(shaping: Shaping, edges: Edge[]) {
  return edges
    .map(
      (edge) =>
        `a ${LEANS[shaping][edge]} ${shaping} 1 st in from the ${edge} edge`,
    )
    .join(' and ');
}
