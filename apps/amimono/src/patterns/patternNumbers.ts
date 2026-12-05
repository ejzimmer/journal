import {
  EvenShaping,
  planEvenShaping,
  planTwoRateShaping,
  ShapingRate,
} from './shaping';
import {
  convertCmToRows,
  convertCmToStitches,
  convertRowsToCm,
} from './gaugeConversions';
import { MeasurementKey, PatternGauge } from './types';

export const RIBBING_CM = 5;
export const FRONT_NECK_DEPTH_CM = 9;
const STRAIGHT_AFTER_RIBBING_CM = 5;
const FIRST_ARMHOLE_BIND_OFF_CM = 2.5;
const SECOND_ARMHOLE_BIND_OFF_CM = 1.25;
const SHOULDER_ROWS_ON_NECK_SIDE = 2;

export type MeasurementValues = Record<MeasurementKey, number>;

// Each number is worked out in the gauge of the step it's knitted in.
export type BodyGauges = Record<
  | 'castOn'
  | 'waistShaping'
  | 'bustShaping'
  | 'firstArmholeBindOff'
  | 'secondArmholeBindOff'
  | 'armholeDecreases'
  | 'neckBindOff'
  | 'shoulders',
  PatternGauge
>;

export type BodyNumbers = {
  castOnStitches: number;
  straightCm: number;
  waistStitches: number;
  waistShaping?: EvenShaping;
  bustStitches: number;
  bustRows: number;
  bustShaping: ShapingRate[];
  armholeBindOffs: [number, number];
  armholeDecreaseRows: number;
  crossChestStitches: number;
  lengthToShouldersCm: number;
  shoulderStitches: number;
  shoulderShortRowStitches: number;
  neckStitches: number;
  frontNeckStartCm: number;
  frontNeckBindOff: number;
  frontNeckDecreasesEveryRow: number;
  frontNeckDecreasesEverySecondRow: number;
};

export function roundToNearestMultiple(value: number, multiple: number) {
  return Math.round(value / multiple) * multiple;
}

function roundUpToMultiple(value: number, multiple: number) {
  return Math.ceil(value / multiple) * multiple;
}

export function calculateBodyNumbers(
  measurements: MeasurementValues,
  gauges: BodyGauges,
): BodyNumbers {
  const castOnStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.castOn, measurements.hips / 2),
    4,
  );
  const waistStitches = roundUpToMultiple(
    convertCmToStitches(gauges.waistShaping, measurements.waist / 2),
    2,
  );
  const waistShapingRows = convertCmToRows(
    gauges.waistShaping,
    measurements.waistToHip - RIBBING_CM - STRAIGHT_AFTER_RIBBING_CM,
  );
  const waistDecreaseRows = (castOnStitches - waistStitches) / 2;
  const waistShaping =
    waistDecreaseRows > 0
      ? planEvenShaping(waistShapingRows, waistDecreaseRows)
      : undefined;
  const spareRows = waistShaping ? waistShaping.spareRows : waistShapingRows;

  const bustStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.bustShaping, measurements.bust / 2),
    2,
  );
  const bustRows = convertCmToRows(
    gauges.bustShaping,
    measurements.hemToArmhole - measurements.waistToHip,
  );
  const bustIncreaseRows = (bustStitches - waistStitches) / 2;

  const armholeBindOffs: [number, number] = [
    Math.round(
      convertCmToStitches(
        gauges.firstArmholeBindOff,
        FIRST_ARMHOLE_BIND_OFF_CM,
      ),
    ),
    Math.round(
      convertCmToStitches(
        gauges.secondArmholeBindOff,
        SECOND_ARMHOLE_BIND_OFF_CM,
      ),
    ),
  ];
  const crossChestStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.armholeDecreases, measurements.crossChest),
    2,
  );
  const stitchesAfterBindOffs =
    bustStitches - 2 * (armholeBindOffs[0] + armholeBindOffs[1]);

  const neckStitches = roundToNearestMultiple(
    convertCmToStitches(gauges.shoulders, measurements.neckWidth),
    2,
  );
  const shoulderStitches =
    (roundToNearestMultiple(
      convertCmToStitches(gauges.shoulders, measurements.crossChest),
      2,
    ) -
      neckStitches) /
    2;
  const lengthToShouldersCm =
    measurements.hemToArmhole + measurements.armholeDepth;
  const totalLengthCm =
    lengthToShouldersCm +
    convertRowsToCm(gauges.shoulders, SHOULDER_ROWS_ON_NECK_SIDE);

  const neckStitchesPerSide =
    roundToNearestMultiple(
      convertCmToStitches(gauges.neckBindOff, measurements.neckWidth),
      2,
    ) / 2;
  const frontNeckBindOff = Math.ceil(neckStitchesPerSide / 2);
  const frontNeckDecreases = neckStitchesPerSide - frontNeckBindOff;
  const frontNeckDecreasesEveryRow = Math.round((frontNeckDecreases * 2) / 3);

  return {
    castOnStitches,
    straightCm: Math.round(
      STRAIGHT_AFTER_RIBBING_CM +
        convertRowsToCm(gauges.waistShaping, spareRows),
    ),
    waistStitches,
    waistShaping,
    bustStitches,
    bustRows,
    bustShaping:
      bustIncreaseRows > 0
        ? planTwoRateShaping(bustRows, bustIncreaseRows)
        : [],
    armholeBindOffs,
    armholeDecreaseRows: Math.max(
      0,
      (stitchesAfterBindOffs - crossChestStitches) / 2,
    ),
    crossChestStitches,
    lengthToShouldersCm: Math.round(lengthToShouldersCm),
    shoulderStitches,
    shoulderShortRowStitches: Math.round(shoulderStitches / 2),
    neckStitches,
    frontNeckStartCm: Math.round(totalLengthCm - FRONT_NECK_DEPTH_CM),
    frontNeckBindOff,
    frontNeckDecreasesEveryRow,
    frontNeckDecreasesEverySecondRow:
      frontNeckDecreases - frontNeckDecreasesEveryRow,
  };
}
