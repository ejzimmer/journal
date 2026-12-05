import { STOCKING_STITCH } from '../projects/stitchPatterns';
import { PatternGauge } from './types';

export function formatStitchPattern(gauge: PatternGauge) {
  return gauge.stitchPattern || STOCKING_STITCH;
}

function describeNeedles({ needleMm }: PatternGauge) {
  return needleMm !== undefined && `${needleMm}mm needles`;
}

function describeYarn({ yarn }: PatternGauge) {
  return yarn && `the ${yarn} yarn`;
}

export function describeNeedlesAndYarn(gauge: PatternGauge) {
  return [describeNeedles(gauge), describeYarn(gauge)]
    .filter(Boolean)
    .join(' and ');
}

export function getNeedleAndYarnChanges(from: PatternGauge, to: PatternGauge) {
  return [
    from.needleMm !== to.needleMm && describeNeedles(to),
    from.yarn !== to.yarn && describeYarn(to),
  ].filter((change): change is string => Boolean(change));
}

export function describeGaugeOption(gauge: PatternGauge) {
  const stitchPattern = formatStitchPattern(gauge);
  return gauge.yarn ? `${stitchPattern}, ${gauge.yarn}` : stitchPattern;
}
