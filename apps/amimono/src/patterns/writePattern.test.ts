import { writePattern } from './writePattern';
import { PatternGauge, PatternInputs } from './types';

const BODY_GAUGE: PatternGauge = {
  id: 'body',
  position: 1,
  stitches: 22,
  rows: 29,
  needleMm: 4.5,
  yarn: 'grey',
};
const SLEEVE_GAUGE: PatternGauge = {
  id: 'sleeves',
  position: 2,
  stitches: 24,
  rows: 31,
  needleMm: 4,
};

const EXAMPLE_INPUTS: PatternInputs = {
  neckWidth: 21,
  crossChest: 43,
  armholeDepth: 23,
  hemToArmhole: 41,
  waistToHip: 28,
  bust: 106.5,
  waist: 98.5,
  hips: 115,
  biceps: 34,
  wrist: 23.5,
  wristToUnderarm: 50,
  neckToBackOfHead: 7,
  hoodWidth: 33,
  hoodHeight: 37,
  hoodDepth: 57,
  capTopPercent: 30,
  gauges: [BODY_GAUGE, SLEEVE_GAUGE],
  stepGauges: {
    sleeves: {
      castOn: 'sleeves',
      ribbing: 'sleeves',
      increases: 'sleeves',
      underarmBindOff: 'sleeves',
      capDecreases: 'sleeves',
      slowCapDecreases: 'sleeves',
      capBindOff: 'sleeves',
    },
  },
};

function findSteps(inputs: PatternInputs, pieceName: string) {
  const piece = writePattern(inputs).find(({ name }) => name === pieceName);
  if (!piece) throw new Error(`No ${pieceName} piece`);
  return piece.steps.map(({ text, stitchCount }) =>
    stitchCount === undefined ? text : `${text} (${stitchCount} sts)`,
  );
}

describe('writePattern', () => {
  describe('for the example cardigan', () => {
    it('writes the back', () => {
      expect(findSteps(EXAMPLE_INPUTS, 'Back')).toEqual([
        'With 4.5mm needles and the grey yarn, CO 128 sts.',
        'Work in ribbing for 5cm.',
        'Work in stocking stitch for 7cm.',
        'Dec 2 sts every 5th row 9 times. (110 sts)',
        'Inc 2 sts every 10th row 2 times, then every 9th row 2 times. (118 sts)',
        'BO 6 sts at the start of the next 2 rows. (106 sts)',
        'BO 3 sts at the start of the next 2 rows. (100 sts)',
        'Dec 2 sts every RS row 3 times. (94 sts)',
        'Continue in pattern until the back measures 64cm.',
        'K24, turn.',
        '(Short row) P12, turn.',
        'K12.',
        'BO 24 sts.',
        'Join yarn at left edge, P24, turn.',
        '(Short row) K12, turn.',
        'P12.',
        'BO 24 sts.',
        'Leave the 46 back neck sts live for the hood.',
      ]);
    });

    describe('writes the fronts', () => {
      const stepsBeforeShaping = [
        'With 4.5mm needles and the grey yarn, CO 64 sts.',
        'Work in ribbing for 5cm.',
        'Work in stocking stitch for 7cm.',
      ];

      it('shapes the right front with its side on the left edge and its neck on the right edge', () => {
        expect(findSteps(EXAMPLE_INPUTS, 'Right front')).toEqual([
          ...stepsBeforeShaping,
          'Dec 1 st every 5th row 9 times. (55 sts)',
          'Inc 1 st every 10th row 2 times, then every 9th row 2 times. (59 sts)',
          'BO 6 sts, then 3 sts at the start of the next 2 wrong side rows. (50 sts)',
          'Dec 1 st every RS row 3 times. (47 sts)',
          'Continue in pattern until the front measures 56cm.',
          'BO 12 sts at the start of the next right side row. (35 sts)',
          'Dec 1 st every row 7 times. (28 sts)',
          'Dec 1 st every RS row 4 times. (24 sts)',
          'Continue in pattern until the front measures 64cm.',
          'P24, turn.',
          '(Short row) K12, turn.',
          'P12.',
          'BO 24 sts.',
        ]);
      });

      it('shapes the left front with its side on the right edge and its neck on the left edge', () => {
        expect(findSteps(EXAMPLE_INPUTS, 'Left front')).toEqual([
          ...stepsBeforeShaping,
          'Dec 1 st every 5th row 9 times. (55 sts)',
          'Inc 1 st every 10th row 2 times, then every 9th row 2 times. (59 sts)',
          'BO 6 sts, then 3 sts at the start of the next 2 right side rows. (50 sts)',
          'Dec 1 st every RS row 3 times. (47 sts)',
          'Continue in pattern until the front measures 56cm.',
          'BO 12 sts at the start of the next wrong side row. (35 sts)',
          'Dec 1 st every row 7 times. (28 sts)',
          'Dec 1 st every RS row 4 times. (24 sts)',
          'Continue in pattern until the front measures 64cm.',
          'K24, turn.',
          '(Short row) P12, turn.',
          'K12.',
          'BO 24 sts.',
        ]);
      });
    });

    it('writes the sleeves in the sleeve gauge', () => {
      expect(findSteps(EXAMPLE_INPUTS, 'Sleeves (make 2)')).toEqual([
        'With 4mm needles, CO 56 sts.',
        'Work in ribbing for 5cm.',
        'Inc 2 sts every 11th row 10 times, then every 10th row 3 times. (82 sts)',
        'BO 10 sts at the start of the next 2 rows. (62 sts)',
        'Dec 2 sts every RS row 17 times. (28 sts)',
        'Dec 2 sts every 3rd RS row 2 times. (24 sts)',
        'BO the remaining 24 sts.',
      ]);
    });

    it('writes the hood', () => {
      expect(findSteps(EXAMPLE_INPUTS, 'Hood')).toEqual([
        'With the right side facing, using 4.5mm needles and the grey yarn, pick up and knit 36 sts along the right front neck edge, PM, K46, PM, pick up and knit 36 sts along the left front neck edge. (118 sts)',
        'Increase 1 st outside each marker every 2nd row 6 times, then every row 8 times. (146 sts)',
        'Over the 46 centre sts, work 44 pairs of short rows around the back of the head.',
        'Decrease 1 st outside each marker every 2nd row 7 times, then every row 43 times. (46 sts)',
      ]);
    });
  });

  describe('when the ribbing is in a ribbing gauge', () => {
    const ribbingGauge: PatternGauge = {
      id: 'ribbing',
      position: 3,
      stitches: 26,
      rows: 34,
      needleMm: 3.5,
      stitchPattern: '2x2 ribbing',
      yarn: 'grey',
    };
    const inputs: PatternInputs = {
      ...EXAMPLE_INPUTS,
      gauges: [...EXAMPLE_INPUTS.gauges, ribbingGauge],
      stepGauges: {
        ...EXAMPLE_INPUTS.stepGauges,
        back: { castOn: 'ribbing', ribbing: 'ribbing' },
      },
    };

    it('casts on and works the ribbing in it, then changes back', () => {
      expect(findSteps(inputs, 'Back').slice(0, 4)).toEqual([
        'With 3.5mm needles and the grey yarn, CO 148 sts in 2x2 ribbing.',
        'Work in 2x2 ribbing for 5cm.',
        'Change to 4.5mm needles and work in stocking stitch for 10cm.',
        'Dec 2 sts every 2nd row 19 times. (110 sts)',
      ]);
    });

    it('leaves the other pieces in their own gauges', () => {
      expect(findSteps(inputs, 'Right front')[0]).toBe(
        'With 4.5mm needles and the grey yarn, CO 64 sts.',
      );
    });
  });

  describe('when a shaping step is in a different gauge', () => {
    it('changes gauge before the shaping', () => {
      const inputs: PatternInputs = {
        ...EXAMPLE_INPUTS,
        stepGauges: { back: { secondArmholeBindOff: 'sleeves' } },
      };

      expect(findSteps(inputs, 'Back').slice(6, 8)).toEqual([
        'Change to 4mm needles. BO 3 sts at the start of the next 2 rows. (100 sts)',
        'Change to 4.5mm needles and the grey yarn. Dec 2 sts every RS row 3 times. (94 sts)',
      ]);
    });
  });

  describe('when there is no yarn name', () => {
    it('casts on without naming one', () => {
      const inputs: PatternInputs = {
        ...EXAMPLE_INPUTS,
        gauges: [{ ...BODY_GAUGE, yarn: undefined }, SLEEVE_GAUGE],
      };

      expect(findSteps(inputs, 'Back')[0]).toBe(
        'With 4.5mm needles, CO 128 sts.',
      );
    });
  });

  describe('when there is no needle size', () => {
    const inputs: PatternInputs = {
      ...EXAMPLE_INPUTS,
      gauges: [{ ...BODY_GAUGE, needleMm: undefined }, SLEEVE_GAUGE],
    };

    it('casts on with just the yarn', () => {
      expect(findSteps(inputs, 'Back')[0]).toBe(
        'With the grey yarn, CO 128 sts.',
      );
    });

    describe('and no yarn name either', () => {
      it('casts on without naming either', () => {
        const unnamedInputs: PatternInputs = {
          ...inputs,
          gauges: [
            { ...BODY_GAUGE, needleMm: undefined, yarn: undefined },
            SLEEVE_GAUGE,
          ],
        };

        expect(findSteps(unnamedInputs, 'Back')[0]).toBe('CO 128 sts.');
      });
    });
  });

  describe('when the waist is as wide as the bust', () => {
    it('knits straight up to the armholes', () => {
      const inputs: PatternInputs = {
        ...EXAMPLE_INPUTS,
        waist: 107.2,
      };

      expect(findSteps(inputs, 'Back')[4]).toBe(
        'Continue in pattern for 38 rows.',
      );
    });
  });
});
