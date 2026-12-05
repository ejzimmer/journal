import {
  convertCmToRows,
  convertCmToStitches,
  convertRowsToCm,
  convertStitchesToCm,
} from './gaugeConversions';
import {
  BodyNumbers,
  FRONT_NECK_DEPTH_CM,
  MeasurementValues,
} from './patternNumbers';
import { planTwoRateShaping, ShapingRate } from './shaping';
import { PatternGauge } from './types';

// The increases, short rows and decreases are planned together over the
// hood's height, so they share one gauge.
export type HoodGauges = Record<'pickUp' | 'shaping', PatternGauge>;

export type FrontNeck = {
  numbers: BodyNumbers;
  gauges: Record<'neckBindOff' | 'neckDecreases', PatternGauge>;
};

export type BackNeck = { stitches: number; gauge: PatternGauge };

export type HoodNumbers = {
  pickUpStitchesPerSide: number;
  centreStitches: number;
  sideStitchesAtBackOfHead: number;
  increases: ShapingRate[];
  increaseRows: number;
  shortRowPairs: number;
  decreases: ShapingRate[];
  decreaseRows: number;
};

function calculateFrontNeckEdgeCm({ numbers, gauges }: FrontNeck) {
  const {
    frontNeckBindOff,
    frontNeckDecreasesEveryRow,
    frontNeckDecreasesEverySecondRow,
  } = numbers;
  const decreases =
    frontNeckDecreasesEveryRow + frontNeckDecreasesEverySecondRow;
  const decreaseRows =
    frontNeckDecreasesEveryRow + 2 * frontNeckDecreasesEverySecondRow;
  const decreaseRowsCm = convertRowsToCm(gauges.neckDecreases, decreaseRows);

  const boundOffCm = convertStitchesToCm(gauges.neckBindOff, frontNeckBindOff);
  const decreaseSlopeCm = Math.hypot(
    convertStitchesToCm(gauges.neckDecreases, decreases),
    decreaseRowsCm,
  );
  return boundOffCm + decreaseSlopeCm + FRONT_NECK_DEPTH_CM - decreaseRowsCm;
}

function planShaping(rows: number, shapingRows: number) {
  return shapingRows > 0 ? planTwoRateShaping(rows, shapingRows) : [];
}

export function calculateHoodNumbers(
  measurements: MeasurementValues,
  gauges: HoodGauges,
  frontNeck: FrontNeck,
  backNeck: BackNeck,
): HoodNumbers {
  const centreStitches = backNeck.stitches;
  const halfCentreCm = convertStitchesToCm(backNeck.gauge, centreStitches) / 2;
  const pickUpStitchesPerSide = Math.round(
    convertCmToStitches(gauges.pickUp, calculateFrontNeckEdgeCm(frontNeck)),
  );
  const sideStitchesAtBackOfHead = Math.max(
    pickUpStitchesPerSide,
    Math.round(
      convertCmToStitches(
        gauges.shaping,
        measurements.hoodWidth - halfCentreCm,
      ),
    ),
  );

  const sideRows = convertCmToRows(
    gauges.shaping,
    measurements.hoodHeight - halfCentreCm,
  );
  const centreRows = convertCmToRows(gauges.shaping, measurements.hoodDepth);
  const increaseRows = Math.min(
    sideRows,
    convertCmToRows(gauges.shaping, measurements.neckToBackOfHead),
  );
  const decreaseRows = sideRows - increaseRows;

  return {
    pickUpStitchesPerSide,
    centreStitches,
    sideStitchesAtBackOfHead,
    increases: planShaping(
      increaseRows,
      sideStitchesAtBackOfHead - pickUpStitchesPerSide,
    ),
    increaseRows,
    shortRowPairs: Math.max(0, Math.floor((centreRows - sideRows) / 2)),
    decreases: planShaping(decreaseRows, sideStitchesAtBackOfHead),
    decreaseRows,
  };
}
