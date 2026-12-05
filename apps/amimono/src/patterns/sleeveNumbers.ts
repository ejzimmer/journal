import {
  convertCmToRows,
  convertCmToStitches,
  convertRowsToCm,
  convertStitchesToCm,
} from './gaugeConversions';
import {
  BodyGauges,
  BodyNumbers,
  MeasurementValues,
  roundToNearestMultiple,
} from './patternNumbers';
import { planTwoRateShaping, ShapingRate } from './shaping';
import { PatternGauge } from './types';

export const SLEEVE_RIBBING_CM = 5;
const EXTRA_ROWS_PER_SLOW_CAP_DECREASE = 4;

// The cap's decreases are planned together, so they share one gauge.
export type SleeveGauges = Record<
  'castOn' | 'increases' | 'underarmBindOff' | 'capShaping',
  PatternGauge
>;

export type BackArmhole = { numbers: BodyNumbers; gauges: BodyGauges };

export type SleeveNumbers = {
  castOnStitches: number;
  bicepsStitches: number;
  increaseRows: number;
  increases: ShapingRate[];
  underarmBindOff: number;
  capStitches: number;
  capTopStitches: number;
  capDecreasesEveryRightSideRow: number;
  capDecreasesEveryThirdRightSideRow: number;
};

function calculateArmholeBindOffCm({ numbers, gauges }: BackArmhole) {
  const [firstBindOff, secondBindOff] = numbers.armholeBindOffs;
  return (
    convertStitchesToCm(gauges.firstArmholeBindOff, firstBindOff) +
    convertStitchesToCm(gauges.secondArmholeBindOff, secondBindOff)
  );
}

function calculateArmholeEdgeCm(
  armholeDepth: number,
  backArmhole: BackArmhole,
) {
  const { numbers, gauges } = backArmhole;
  const decreaseRows = 2 * numbers.armholeDecreaseRows;
  const shapingCm =
    convertRowsToCm(gauges.firstArmholeBindOff, 2) +
    convertRowsToCm(gauges.secondArmholeBindOff, 2) +
    convertRowsToCm(gauges.armholeDecreases, decreaseRows);

  const decreaseSlopeCm = Math.hypot(
    convertStitchesToCm(gauges.armholeDecreases, numbers.armholeDecreaseRows),
    convertRowsToCm(gauges.armholeDecreases, decreaseRows),
  );
  return (
    calculateArmholeBindOffCm(backArmhole) +
    decreaseSlopeCm +
    armholeDepth -
    shapingCm
  );
}

function planCapDecreases(rows: number, decreasesPerSide: number) {
  const everyRightSideRows = 2 * decreasesPerSide;
  const spareRows = Math.max(
    0,
    Math.floor((rows - everyRightSideRows) / 2) * 2,
  );
  const everyThirdRightSideRow = Math.min(
    decreasesPerSide,
    Math.floor(spareRows / EXTRA_ROWS_PER_SLOW_CAP_DECREASE),
  );
  return {
    capDecreasesEveryRightSideRow: decreasesPerSide - everyThirdRightSideRow,
    capDecreasesEveryThirdRightSideRow: everyThirdRightSideRow,
  };
}

export function calculateSleeveNumbers(
  measurements: MeasurementValues,
  gauges: SleeveGauges,
  backArmhole: BackArmhole,
): SleeveNumbers {
  const castOnStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.castOn, measurements.wrist),
    2,
  );
  const bicepsStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.increases, measurements.biceps),
    2,
  );
  const increaseRows = convertCmToRows(
    gauges.increases,
    measurements.wristToUnderarm - SLEEVE_RIBBING_CM,
  );
  const increasePairs = (bicepsStitches - castOnStitches) / 2;

  const underarmBindOff = Math.round(
    convertCmToStitches(
      gauges.underarmBindOff,
      calculateArmholeBindOffCm(backArmhole),
    ),
  );
  const capStitches = bicepsStitches - 2 * underarmBindOff;
  const capTopStitches = roundToNearestMultiple(
    (bicepsStitches * measurements.capTopPercent) / 100,
    2,
  );
  const decreasesPerSide = (capStitches - capTopStitches) / 2;

  const armholeCm =
    2 * calculateArmholeEdgeCm(measurements.armholeDepth, backArmhole);
  const slopeCm =
    (armholeCm -
      2 * convertStitchesToCm(gauges.underarmBindOff, underarmBindOff) -
      convertStitchesToCm(gauges.capShaping, capTopStitches)) /
    2;
  const slopeBaseCm = convertStitchesToCm(gauges.capShaping, decreasesPerSide);
  const capHeightCm = Math.sqrt(Math.max(0, slopeCm ** 2 - slopeBaseCm ** 2));

  return {
    castOnStitches,
    bicepsStitches,
    increaseRows,
    increases:
      increasePairs > 0 ? planTwoRateShaping(increaseRows, increasePairs) : [],
    underarmBindOff,
    capStitches,
    capTopStitches,
    ...planCapDecreases(
      convertCmToRows(gauges.capShaping, capHeightCm),
      decreasesPerSide,
    ),
  };
}
