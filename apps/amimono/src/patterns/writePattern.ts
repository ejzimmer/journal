import { createPieceStepWriter } from './createPieceStepWriter';
import { calculateHoodNumbers } from './hoodNumbers';
import {
  BodyGauges,
  BodyNumbers,
  calculateBodyNumbers,
  RIBBING_CM,
} from './patternNumbers';
import {
  BOTH_EDGES,
  describeEdgeShaping,
  describeShapingRates,
  Edge,
  formatTimes,
} from './shapingWording';
import { calculateSleeveNumbers, SLEEVE_RIBBING_CM } from './sleeveNumbers';
import { PatternGauge, PatternInputs, PatternPiece } from './types';

type PieceStepWriter = ReturnType<typeof createPieceStepWriter>;

type PieceShape = {
  sideEdges: Edge[];
  divide: (stitches: number) => number;
};

const BACK: PieceShape = { sideEdges: BOTH_EDGES, divide: (sts) => sts };

function writeCastOn(stitches: number) {
  return (needlesAndYarn: string, gauge: PatternGauge) => {
    const stitchPattern = gauge.stitchPattern
      ? ` in ${gauge.stitchPattern}`
      : '';
    return needlesAndYarn
      ? `With ${needlesAndYarn}, cast on ${stitches} sts${stitchPattern}.`
      : `Cast on ${stitches} sts${stitchPattern}.`;
  };
}

function writeBodyStepsToArmholes(
  writer: PieceStepWriter,
  numbers: BodyNumbers,
  { sideEdges, divide }: PieceShape,
) {
  writer.startWith('castOn', writeCastOn(divide(numbers.castOnStitches)));
  writer.workLength('ribbing', `for ${RIBBING_CM}cm`);
  writer.workLength('straight', `for ${numbers.straightCm}cm`);

  if (numbers.waistShaping) {
    writer.work(
      'waistDecreases',
      `Work ${describeEdgeShaping('decrease', sideEdges)} ${describeShapingRates([numbers.waistShaping.rate])} (${divide(numbers.waistStitches)} sts).`,
    );
  }

  if (numbers.bustShaping.length > 0) {
    writer.work(
      'bustShaping',
      `Work ${describeEdgeShaping('increase', sideEdges)} ${describeShapingRates(numbers.bustShaping)} (${divide(numbers.bustStitches)} sts).`,
    );
  } else {
    writer.workLength('bustShaping', `for ${numbers.bustRows} rows`);
  }
}

function findBackGauges(writer: PieceStepWriter): BodyGauges {
  return {
    castOn: writer.findGauge('castOn'),
    waistShaping: writer.findGauge('waistDecreases'),
    bustShaping: writer.findGauge('bustShaping'),
    firstArmholeBindOff: writer.findGauge('firstArmholeBindOff'),
    secondArmholeBindOff: writer.findGauge('secondArmholeBindOff'),
    armholeDecreases: writer.findGauge('armholeDecreases'),
    neckBindOff: writer.findGauge('shoulders'),
    shoulders: writer.findGauge('shoulders'),
  };
}

function writeBack(inputs: PatternInputs) {
  const writer = createPieceStepWriter(inputs, 'back');
  const gauges = findBackGauges(writer);
  const numbers = calculateBodyNumbers(inputs, gauges);
  const [firstBindOff, secondBindOff] = numbers.armholeBindOffs;
  const afterFirstBindOff = numbers.bustStitches - 2 * firstBindOff;
  const afterSecondBindOff = afterFirstBindOff - 2 * secondBindOff;

  writeBodyStepsToArmholes(writer, numbers, BACK);
  writer.work(
    'firstArmholeBindOff',
    `Bind off ${firstBindOff} sts at the start of the next 2 rows (${afterFirstBindOff} sts).`,
  );
  writer.work(
    'secondArmholeBindOff',
    `Bind off ${secondBindOff} sts at the start of the next 2 rows (${afterSecondBindOff} sts).`,
  );
  if (numbers.armholeDecreaseRows > 0) {
    writer.work(
      'armholeDecreases',
      `Work ${describeEdgeShaping('decrease', BOTH_EDGES)} every right side row ${formatTimes(numbers.armholeDecreaseRows)} (${afterSecondBindOff - 2 * numbers.armholeDecreaseRows} sts).`,
    );
  }
  writer.workLength(
    'knitToShoulders',
    `until the back measures ${numbers.lengthToShouldersCm}cm`,
  );
  writer.work(
    'shoulders',
    `On each side, short row across the ${numbers.shoulderShortRowStitches} sts on the neck side, then bind off all ${numbers.shoulderStitches} shoulder sts.`,
  );
  writer.addWithoutGauge(
    'leaveNeckLive',
    `Leave the ${numbers.neckStitches} back neck sts live for the hood.`,
  );

  return { steps: writer.steps, numbers, gauges };
}

type FrontSide = {
  piece: 'rightFront' | 'leftFront';
  sideEdge: Edge;
  neckEdge: Edge;
};

const RIGHT_FRONT: FrontSide = {
  piece: 'rightFront',
  sideEdge: 'left',
  neckEdge: 'right',
};
const LEFT_FRONT: FrontSide = {
  piece: 'leftFront',
  sideEdge: 'right',
  neckEdge: 'left',
};

function findRowsStartingAt(edge: Edge) {
  return edge === 'right' ? 'right side' : 'wrong side';
}

function findFrontGauges(writer: PieceStepWriter): BodyGauges {
  return {
    castOn: writer.findGauge('castOn'),
    waistShaping: writer.findGauge('waistDecreases'),
    bustShaping: writer.findGauge('bustShaping'),
    firstArmholeBindOff: writer.findGauge('armholeBindOffs'),
    secondArmholeBindOff: writer.findGauge('armholeBindOffs'),
    armholeDecreases: writer.findGauge('armholeDecreases'),
    neckBindOff: writer.findGauge('neckBindOff'),
    shoulders: writer.findGauge('shoulders'),
  };
}

function writeFront(
  inputs: PatternInputs,
  { piece, sideEdge, neckEdge }: FrontSide,
) {
  const writer = createPieceStepWriter(inputs, piece);
  const numbers = calculateBodyNumbers(inputs, findFrontGauges(writer));
  const [firstBindOff, secondBindOff] = numbers.armholeBindOffs;
  const afterBindOffs = numbers.bustStitches / 2 - firstBindOff - secondBindOff;
  const afterArmhole = afterBindOffs - numbers.armholeDecreaseRows;
  const afterNeckBindOff = afterArmhole - numbers.frontNeckBindOff;

  writeBodyStepsToArmholes(writer, numbers, {
    sideEdges: [sideEdge],
    divide: (sts) => sts / 2,
  });
  writer.work(
    'armholeBindOffs',
    `Bind off ${firstBindOff} sts, then ${secondBindOff} sts at the start of the next 2 ${findRowsStartingAt(sideEdge)} rows (${afterBindOffs} sts).`,
  );
  if (numbers.armholeDecreaseRows > 0) {
    writer.work(
      'armholeDecreases',
      `Work ${describeEdgeShaping('decrease', [sideEdge])} every right side row ${formatTimes(numbers.armholeDecreaseRows)} (${afterArmhole} sts).`,
    );
  }
  writer.workLength(
    'knitToNeck',
    `until the front measures ${numbers.frontNeckStartCm}cm`,
  );
  writer.work(
    'neckBindOff',
    `Bind off ${numbers.frontNeckBindOff} sts at the start of the next ${findRowsStartingAt(neckEdge)} row (${afterNeckBindOff} sts).`,
  );
  writer.work(
    'neckDecreases',
    `Work ${describeEdgeShaping('decrease', [neckEdge])} ${describeShapingRates(
      [
        { interval: 1, count: numbers.frontNeckDecreasesEveryRow },
        { interval: 2, count: numbers.frontNeckDecreasesEverySecondRow },
      ].filter(({ count }) => count > 0),
    )} (${numbers.shoulderStitches} sts).`,
  );
  writer.workLength(
    'knitToShoulders',
    `until the front measures ${numbers.lengthToShouldersCm}cm`,
  );
  writer.work(
    'shoulders',
    `Short row across the ${numbers.shoulderShortRowStitches} sts on the neck side, then bind off all ${numbers.shoulderStitches} shoulder sts.`,
  );

  return {
    steps: writer.steps,
    neck: {
      numbers,
      gauges: {
        neckBindOff: writer.findGauge('neckBindOff'),
        neckDecreases: writer.findGauge('neckDecreases'),
      },
    },
  };
}

function writeSleeves(
  inputs: PatternInputs,
  back: ReturnType<typeof writeBack>,
) {
  const writer = createPieceStepWriter(inputs, 'sleeves');
  const numbers = calculateSleeveNumbers(
    inputs,
    {
      castOn: writer.findGauge('castOn'),
      increases: writer.findGauge('increases'),
      underarmBindOff: writer.findGauge('underarmBindOff'),
      capShaping: writer.findGauge('capDecreases'),
    },
    back,
  );
  const afterRightSideDecreases =
    numbers.capStitches - 2 * numbers.capDecreasesEveryRightSideRow;

  writer.startWith('castOn', writeCastOn(numbers.castOnStitches));
  writer.workLength('ribbing', `for ${SLEEVE_RIBBING_CM}cm`);
  if (numbers.increases.length > 0) {
    writer.work(
      'increases',
      `Work ${describeEdgeShaping('increase', BOTH_EDGES)} ${describeShapingRates(numbers.increases)} (${numbers.bicepsStitches} sts).`,
    );
  } else {
    writer.workLength('increases', `for ${numbers.increaseRows} rows`);
  }
  writer.work(
    'underarmBindOff',
    `Bind off ${numbers.underarmBindOff} sts at the start of the next 2 rows (${numbers.capStitches} sts).`,
  );
  if (numbers.capDecreasesEveryRightSideRow > 0) {
    writer.work(
      'capDecreases',
      `Work ${describeEdgeShaping('decrease', BOTH_EDGES)} every right side row ${formatTimes(numbers.capDecreasesEveryRightSideRow)} (${afterRightSideDecreases} sts).`,
    );
  }
  if (numbers.capDecreasesEveryThirdRightSideRow > 0) {
    writer.work(
      'slowCapDecreases',
      `Work ${describeEdgeShaping('decrease', BOTH_EDGES)} every 3rd right side row ${formatTimes(numbers.capDecreasesEveryThirdRightSideRow)} (${numbers.capTopStitches} sts).`,
    );
  }
  writer.work(
    'capBindOff',
    `Bind off the remaining ${numbers.capTopStitches} sts.`,
  );
  return writer.steps;
}

function writeHood(
  inputs: PatternInputs,
  back: ReturnType<typeof writeBack>,
  rightFront: ReturnType<typeof writeFront>,
) {
  const writer = createPieceStepWriter(inputs, 'hood');
  const numbers = calculateHoodNumbers(
    inputs,
    {
      pickUp: writer.findGauge('pickUp'),
      shaping: writer.findGauge('increases'),
    },
    rightFront.neck,
    { stitches: back.numbers.neckStitches, gauge: back.gauges.shoulders },
  );
  const { pickUpStitchesPerSide, centreStitches, sideStitchesAtBackOfHead } =
    numbers;
  const pickedUpStitches = 2 * pickUpStitchesPerSide + centreStitches;

  writer.startWith('pickUp', (needlesAndYarn, gauge) => {
    const stitchPattern = gauge.stitchPattern
      ? ` Work in ${gauge.stitchPattern}.`
      : '';
    const usingNeedlesAndYarn = needlesAndYarn
      ? ` using ${needlesAndYarn},`
      : '';
    return `With the right side facing,${usingNeedlesAndYarn} pick up and knit ${pickUpStitchesPerSide} sts along the right front neck edge, knit across the ${centreStitches} live back neck sts, then pick up and knit ${pickUpStitchesPerSide} sts along the left front neck edge (${pickedUpStitches} sts). Place a marker either side of the back sts.${stitchPattern}`;
  });
  if (numbers.increases.length > 0) {
    writer.work(
      'increases',
      `Increase 1 st outside each marker ${describeShapingRates(numbers.increases)} (${2 * sideStitchesAtBackOfHead + centreStitches} sts).`,
    );
  } else {
    writer.workLength('increases', `for ${numbers.increaseRows} rows`);
  }
  if (numbers.shortRowPairs > 0) {
    writer.work(
      'shortRows',
      `Over the ${centreStitches} centre sts, work ${numbers.shortRowPairs} pairs of short rows around the back of the head.`,
    );
  }
  if (numbers.decreases.length > 0) {
    writer.work(
      'decreases',
      `Decrease 1 st outside each marker ${describeShapingRates(numbers.decreases)} (${centreStitches} sts).`,
    );
  }
  return writer.steps;
}

export function writePattern(inputs: PatternInputs): PatternPiece[] {
  const back = writeBack(inputs);
  const rightFront = writeFront(inputs, RIGHT_FRONT);
  const leftFront = writeFront(inputs, LEFT_FRONT);

  return [
    { key: 'back', name: 'Back', steps: back.steps },
    { key: 'rightFront', name: 'Right front', steps: rightFront.steps },
    { key: 'leftFront', name: 'Left front', steps: leftFront.steps },
    {
      key: 'sleeves',
      name: 'Sleeves (make 2)',
      steps: writeSleeves(inputs, back),
    },
    { key: 'hood', name: 'Hood', steps: writeHood(inputs, back, rightFront) },
  ];
}
