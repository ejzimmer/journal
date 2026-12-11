import { findStepGauge } from './findStepGauge';
import {
  describeNeedlesAndYarn,
  formatStitchPattern,
  getNeedleAndYarnChanges,
} from './gaugeWording';
import {
  PatternGauge,
  PatternInputs,
  PatternPieceKey,
  PatternStep,
  PatternStepKey,
} from './types';

export type StepLine = {
  text: string;
  stitchCount?: number;
};

// Writes a piece's steps in order, so each step can say what changes from the
// gauge of the step before it.
export function createPieceStepWriter(
  inputs: PatternInputs,
  piece: PatternPieceKey,
) {
  const steps: PatternStep[] = [];
  let currentGauge: PatternGauge | undefined;
  let isInPattern = false;

  const findGauge = (key: PatternStepKey) => findStepGauge(inputs, piece, key);

  // A step can be written over several lines. Only its first line carries the
  // gauge, so the gauge picker shows once per step.
  const addLines = (
    key: PatternStepKey,
    gauge: PatternGauge | undefined,
    lines: StepLine[],
  ) => {
    lines.forEach((line, index) => {
      steps.push({
        id: index === 0 ? key : `${key}-${index + 1}`,
        key,
        gaugeId: index === 0 ? gauge?.id : undefined,
        ...line,
      });
    });
    if (gauge) currentGauge = gauge;
  };

  const describeGaugeChange = (gauge: PatternGauge) => {
    if (!currentGauge || currentGauge.id === gauge.id) return '';
    const changes = getNeedleAndYarnChanges(currentGauge, gauge);
    if (formatStitchPattern(currentGauge) !== formatStitchPattern(gauge)) {
      changes.push(formatStitchPattern(gauge));
    }
    return changes.length > 0 ? `Change to ${changes.join(' and ')}. ` : '';
  };

  const describeWorkingIn = (
    gauge: PatternGauge,
    stitchPattern: string,
    length: string,
  ) => {
    const changes = currentGauge
      ? getNeedleAndYarnChanges(currentGauge, gauge)
      : [];
    return changes.length > 0
      ? `Change to ${changes.join(' and ')} and work in ${stitchPattern} ${length}.`
      : `Work in ${stitchPattern} ${length}.`;
  };

  const workLines = (
    key: PatternStepKey,
    [firstLine, ...otherLines]: StepLine[],
  ) => {
    const gauge = findGauge(key);
    addLines(key, gauge, [
      { ...firstLine, text: `${describeGaugeChange(gauge)}${firstLine.text}` },
      ...otherLines,
    ]);
    isInPattern = true;
  };

  return {
    steps,
    findGauge,
    startWith(
      key: PatternStepKey,
      writeStart: (needlesAndYarn: string, gauge: PatternGauge) => string,
      stitchCount?: number,
    ) {
      const gauge = findGauge(key);
      addLines(key, gauge, [
        { text: writeStart(describeNeedlesAndYarn(gauge), gauge), stitchCount },
      ]);
      isInPattern = false;
    },
    workRibbing(
      key: PatternStepKey,
      length: string,
      fabricKey: PatternStepKey,
    ) {
      const gauge = findGauge(key);
      const isSameGaugeAsFabric = gauge.id === findGauge(fabricKey).id;
      const stitchPattern = isSameGaugeAsFabric
        ? 'ribbing'
        : formatStitchPattern(gauge);
      addLines(key, gauge, [
        { text: describeWorkingIn(gauge, stitchPattern, length) },
      ]);
      isInPattern = false;
    },
    workLength(key: PatternStepKey, length: string) {
      const gauge = findGauge(key);
      const text =
        isInPattern && currentGauge?.id === gauge.id
          ? `Continue in pattern ${length}.`
          : describeWorkingIn(gauge, formatStitchPattern(gauge), length);
      addLines(key, gauge, [{ text }]);
      isInPattern = true;
    },
    workLines,
    work(key: PatternStepKey, text: string, stitchCount?: number) {
      workLines(key, [{ text, stitchCount }]);
    },
    addWithoutGauge(key: PatternStepKey, text: string) {
      addLines(key, undefined, [{ text }]);
    },
  };
}
