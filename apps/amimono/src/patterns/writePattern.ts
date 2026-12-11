import { createPieceStepWriter, StepLine } from './createPieceStepWriter';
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
      ? `With ${needlesAndYarn}, CO ${stitches} sts${stitchPattern}.`
      : `CO ${stitches} sts${stitchPattern}.`;
  };
}

function writeShoulderFromRightSide({
  shoulderStitches,
  shoulderShortRowStitches,
}: BodyNumbers): StepLine[] {
  return [
    { text: `K${shoulderStitches}, turn.` },
    { text: `(Short row) P${shoulderShortRowStitches}, turn.` },
    { text: `K${shoulderShortRowStitches}.` },
    { text: `BO ${shoulderStitches} sts.` },
  ];
}

function writeShoulderFromWrongSide(
  { shoulderStitches, shoulderShortRowStitches }: BodyNumbers,
  joiningYarn = '',
): StepLine[] {
  return [
    { text: `${joiningYarn}P${shoulderStitches}, turn.` },
    { text: `(Short row) K${shoulderShortRowStitches}, turn.` },
    { text: `P${shoulderShortRowStitches}.` },
    { text: `BO ${shoulderStitches} sts.` },
  ];
}

function writeBodyStepsToArmholes(
  writer: PieceStepWriter,
  numbers: BodyNumbers,
  { sideEdges, divide }: PieceShape,
) {
  writer.startWith('castOn', writeCastOn(divide(numbers.castOnStitches)));
  writer.workRibbing('ribbing', `for ${RIBBING_CM}cm`, 'straight');
  writer.workLength('straight', `for ${numbers.straightCm}cm`);

  if (numbers.waistShaping) {
    writer.work(
      'waistDecreases',
      `${describeEdgeShaping('decrease', sideEdges)} ${describeShapingRates([numbers.waistShaping.rate])}.`,
      divide(numbers.waistStitches),
    );
  }

  if (numbers.bustShaping.length > 0) {
    writer.work(
      'bustShaping',
      `${describeEdgeShaping('increase', sideEdges)} ${describeShapingRates(numbers.bustShaping)}.`,
      divide(numbers.bustStitches),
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
    `BO ${firstBindOff} sts at the start of the next 2 rows.`,
    afterFirstBindOff,
  );
  writer.work(
    'secondArmholeBindOff',
    `BO ${secondBindOff} sts at the start of the next 2 rows.`,
    afterSecondBindOff,
  );
  if (numbers.armholeDecreaseRows > 0) {
    writer.work(
      'armholeDecreases',
      `${describeEdgeShaping('decrease', BOTH_EDGES)} every RS row ${formatTimes(numbers.armholeDecreaseRows)}.`,
      afterSecondBindOff - 2 * numbers.armholeDecreaseRows,
    );
  }
  writer.workLength(
    'knitToShoulders',
    `until the back measures ${numbers.lengthToShouldersCm}cm`,
  );
  writer.workLines('shoulders', [
    ...writeShoulderFromRightSide(numbers),
    ...writeShoulderFromWrongSide(numbers, 'Join yarn at left edge, '),
  ]);
  writer.addWithoutGauge(
    'leaveNeckLive',
    `Leave the ${numbers.neckStitches} back neck sts live for the hood.`,
  );

  return { steps: writer.steps, numbers, gauges };
}

function writeNeckDecreases(
  numbers: BodyNumbers,
  afterNeckBindOff: number,
  neckEdge: Edge,
): StepLine[] {
  const decrease = describeEdgeShaping('decrease', [neckEdge]);
  const everyRow = numbers.frontNeckDecreasesEveryRow;
  const everyRightSideRow = numbers.frontNeckDecreasesEverySecondRow;
  const lines: StepLine[] = [];

  if (everyRow > 0) {
    lines.push({
      text: `${decrease} every row ${formatTimes(everyRow)}.`,
      stitchCount: afterNeckBindOff - everyRow,
    });
  }
  if (everyRightSideRow > 0) {
    lines.push({
      text: `${decrease} every RS row ${formatTimes(everyRightSideRow)}.`,
      stitchCount: numbers.shoulderStitches,
    });
  }
  return lines;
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
    `BO ${firstBindOff} sts, then ${secondBindOff} sts at the start of the next 2 ${findRowsStartingAt(sideEdge)} rows.`,
    afterBindOffs,
  );
  if (numbers.armholeDecreaseRows > 0) {
    writer.work(
      'armholeDecreases',
      `${describeEdgeShaping('decrease', [sideEdge])} every RS row ${formatTimes(numbers.armholeDecreaseRows)}.`,
      afterArmhole,
    );
  }
  writer.workLength(
    'knitToNeck',
    `until the front measures ${numbers.frontNeckStartCm}cm`,
  );
  writer.work(
    'neckBindOff',
    `BO ${numbers.frontNeckBindOff} sts at the start of the next ${findRowsStartingAt(neckEdge)} row.`,
    afterNeckBindOff,
  );
  const neckDecreaseLines = writeNeckDecreases(
    numbers,
    afterNeckBindOff,
    neckEdge,
  );
  if (neckDecreaseLines.length > 0) {
    writer.workLines('neckDecreases', neckDecreaseLines);
  }
  writer.workLength(
    'knitToShoulders',
    `until the front measures ${numbers.lengthToShouldersCm}cm`,
  );
  writer.workLines(
    'shoulders',
    sideEdge === 'right'
      ? writeShoulderFromRightSide(numbers)
      : writeShoulderFromWrongSide(numbers),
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
  writer.workRibbing('ribbing', `for ${SLEEVE_RIBBING_CM}cm`, 'increases');
  if (numbers.increases.length > 0) {
    writer.work(
      'increases',
      `${describeEdgeShaping('increase', BOTH_EDGES)} ${describeShapingRates(numbers.increases)}.`,
      numbers.bicepsStitches,
    );
  } else {
    writer.workLength('increases', `for ${numbers.increaseRows} rows`);
  }
  writer.work(
    'underarmBindOff',
    `BO ${numbers.underarmBindOff} sts at the start of the next 2 rows.`,
    numbers.capStitches,
  );
  if (numbers.capDecreasesEveryRightSideRow > 0) {
    writer.work(
      'capDecreases',
      `${describeEdgeShaping('decrease', BOTH_EDGES)} every RS row ${formatTimes(numbers.capDecreasesEveryRightSideRow)}.`,
      afterRightSideDecreases,
    );
  }
  if (numbers.capDecreasesEveryThirdRightSideRow > 0) {
    writer.work(
      'slowCapDecreases',
      `${describeEdgeShaping('decrease', BOTH_EDGES)} every 3rd RS row ${formatTimes(numbers.capDecreasesEveryThirdRightSideRow)}.`,
      numbers.capTopStitches,
    );
  }
  writer.work('capBindOff', `BO the remaining ${numbers.capTopStitches} sts.`);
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

  writer.startWith(
    'pickUp',
    (needlesAndYarn, gauge) => {
      const stitchPattern = gauge.stitchPattern
        ? ` Work in ${gauge.stitchPattern}.`
        : '';
      const usingNeedlesAndYarn = needlesAndYarn
        ? ` using ${needlesAndYarn},`
        : '';
      return `With the right side facing,${usingNeedlesAndYarn} pick up and knit ${pickUpStitchesPerSide} sts along the right front neck edge, PM, K${centreStitches}, PM, pick up and knit ${pickUpStitchesPerSide} sts along the left front neck edge.${stitchPattern}`;
    },
    pickedUpStitches,
  );
  if (numbers.increases.length > 0) {
    writer.work(
      'increases',
      `Increase 1 st outside each marker ${describeShapingRates(numbers.increases)}.`,
      2 * sideStitchesAtBackOfHead + centreStitches,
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
      `Decrease 1 st outside each marker ${describeShapingRates(numbers.decreases)}.`,
      centreStitches,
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
