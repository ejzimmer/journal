import { PatternGauge } from './types';

type GaugeCounts = Pick<PatternGauge, 'stitches' | 'rows'>;

export function convertCmToStitches(gauge: GaugeCounts, cm: number) {
  return (cm * gauge.stitches) / 10;
}

export function convertCmToRows(gauge: GaugeCounts, cm: number) {
  return Math.round((cm * gauge.rows) / 10);
}

export function convertStitchesToCm(gauge: GaugeCounts, stitches: number) {
  return (stitches * 10) / gauge.stitches;
}

export function convertRowsToCm(gauge: GaugeCounts, rows: number) {
  return (rows * 10) / gauge.rows;
}
