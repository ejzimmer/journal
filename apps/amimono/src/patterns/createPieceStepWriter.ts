import { findStepGauge } from './findStepGauge';
import {
  describeNeedlesAndYarn,
  formatStitchPattern,
  listNeedleAndYarnChanges,
} from './gaugeWording';
import {
  PatternGauge,
  PatternInputs,
  PatternPieceKey,
  PatternStep,
  PatternStepKey,
} from './types';

// Writes a piece's steps in order, so each step can say what changes from the
// gauge of the step before it.
export function createPieceStepWriter(
  inputs: PatternInputs,
  piece: PatternPieceKey,
) {
  const steps: PatternStep[] = [];
  let currentGauge: PatternGauge | undefined;
  let hasWorkedRows = false;

  const findGauge = (key: PatternStepKey) => findStepGauge(inputs, piece, key);

  const addStep = (key: PatternStepKey, gauge: PatternGauge, text: string) => {
    steps.push({ key, text, gaugeId: gauge.id });
    currentGauge = gauge;
  };

  const describeGaugeChange = (gauge: PatternGauge) => {
    if (!currentGauge || currentGauge.id === gauge.id) return '';
    const changes = listNeedleAndYarnChanges(currentGauge, gauge);
    if (formatStitchPattern(currentGauge) !== formatStitchPattern(gauge)) {
      changes.push(formatStitchPattern(gauge));
    }
    return changes.length > 0 ? `Change to ${changes.join(' and ')}. ` : '';
  };

  return {
    steps,
    findGauge,
    startWith(
      key: PatternStepKey,
      writeStart: (needlesAndYarn: string, gauge: PatternGauge) => string,
    ) {
      const gauge = findGauge(key);
      addStep(key, gauge, writeStart(describeNeedlesAndYarn(gauge), gauge));
      hasWorkedRows = false;
    },
    workLength(key: PatternStepKey, length: string) {
      const gauge = findGauge(key);
      const stitchPattern = formatStitchPattern(gauge);
      if (currentGauge?.id === gauge.id) {
        addStep(
          key,
          gauge,
          hasWorkedRows
            ? `Continue in pattern ${length}.`
            : `Work ${stitchPattern} ${length}.`,
        );
      } else {
        const changes = currentGauge
          ? listNeedleAndYarnChanges(currentGauge, gauge)
          : [];
        addStep(
          key,
          gauge,
          changes.length > 0
            ? `Change to ${changes.join(' and ')} and knit ${stitchPattern} ${length}.`
            : `Knit ${stitchPattern} ${length}.`,
        );
      }
      hasWorkedRows = true;
    },
    work(key: PatternStepKey, text: string) {
      const gauge = findGauge(key);
      addStep(key, gauge, `${describeGaugeChange(gauge)}${text}`);
      hasWorkedRows = true;
    },
    addWithoutGauge(key: PatternStep['key'], text: string) {
      steps.push({ key, text });
    },
  };
}
