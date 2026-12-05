import { STOCKING_STITCH } from '../projects/stitchPatterns';
import { PatternGauge } from './types';

export function formatStitchPattern(gauge: PatternGauge) {
  return gauge.stitchPattern || STOCKING_STITCH;
}

export function describeNeedlesAndYarn(gauge: PatternGauge) {
  const needles = `${gauge.needleMm}mm needles`;
  return gauge.yarn ? `${needles} and the ${gauge.yarn} yarn` : needles;
}

export function listNeedleAndYarnChanges(from: PatternGauge, to: PatternGauge) {
  return [
    from.needleMm !== to.needleMm && `${to.needleMm}mm needles`,
    to.yarn && from.yarn !== to.yarn && `the ${to.yarn} yarn`,
  ].filter((change) => typeof change === 'string');
}

export function describeGaugeOption(gauge: PatternGauge) {
  const stitchPattern = formatStitchPattern(gauge);
  return gauge.yarn ? `${stitchPattern}, ${gauge.yarn}` : stitchPattern;
}
