import {
  isBodyMeasurement,
  isEasedMeasurement,
  MEASUREMENT_KEYS,
} from './measurements';
import {
  BlockBase,
  BlockMeasurement,
  BlockMeasurements,
  BodyMeasurements,
  JumperBlock,
  JumperGauge,
  JumperInputs,
  JumperPattern,
  MeasurementKey,
  PatternBase,
  PatternMeasurements,
} from './types';

export type SavedJumperSets = {
  bodyMeasurements: Record<string, BodyMeasurements>;
  blocks: Record<string, JumperBlock>;
  patterns: Record<string, JumperPattern>;
};

export function findBodyMeasurementsForBlock(
  basedOn: BlockBase,
  sets: SavedJumperSets,
): BodyMeasurements | undefined {
  if (basedOn.type === 'bodyMeasurements') {
    return sets.bodyMeasurements[basedOn.id];
  }
  const block = sets.blocks[basedOn.id];
  return block && findBodyMeasurementsForBlock(block.basedOn, sets);
}

export function resolveBlockBaseMeasurements(
  basedOn: BlockBase,
  sets: SavedJumperSets,
): BlockMeasurements {
  if (basedOn.type === 'bodyMeasurements') return {};
  const block = sets.blocks[basedOn.id];
  return block ? resolveBlockMeasurements(block, sets) : {};
}

function resolveBlockMeasurements(
  block: JumperBlock,
  sets: SavedJumperSets,
): BlockMeasurements {
  return {
    ...resolveBlockBaseMeasurements(block.basedOn, sets),
    ...block.measurements,
  };
}

export function calculateEasedTotal(
  key: MeasurementKey,
  easeCm: number | undefined,
  bodyMeasurements: BodyMeasurements | undefined,
) {
  if (!isBodyMeasurement(key)) return undefined;
  const bodyCm = bodyMeasurements?.measurements?.[key];
  if (bodyCm === undefined) return undefined;
  return isEasedMeasurement(key) ? bodyCm + (easeCm ?? 0) : bodyCm;
}

export function calculateBlockTotal(
  key: MeasurementKey,
  measurement: BlockMeasurement | undefined,
  bodyMeasurements: BodyMeasurements | undefined,
) {
  return (
    measurement?.totalCm ??
    calculateEasedTotal(key, measurement?.easeCm, bodyMeasurements)
  );
}

function calculateBlockTotals(
  block: JumperBlock,
  sets: SavedJumperSets,
): PatternMeasurements {
  const bodyMeasurements = findBodyMeasurementsForBlock(block.basedOn, sets);
  const measurements = resolveBlockMeasurements(block, sets);
  return Object.fromEntries(
    MEASUREMENT_KEYS.map((key) => [
      key,
      calculateBlockTotal(key, measurements[key], bodyMeasurements),
    ]).filter(([, totalCm]) => totalCm !== undefined),
  );
}

export function resolvePatternBaseMeasurements(
  basedOn: PatternBase,
  sets: SavedJumperSets,
): PatternMeasurements {
  if (basedOn.type === 'block') {
    const block = sets.blocks[basedOn.id];
    return block ? calculateBlockTotals(block, sets) : {};
  }
  const pattern = sets.patterns[basedOn.id];
  return pattern
    ? {
        ...resolvePatternBaseMeasurements(pattern.basedOn, sets),
        ...pattern.measurements,
      }
    : {};
}

export function convertMeasurementsToInputs(
  measurements: PatternMeasurements,
  gauge: JumperGauge | undefined,
  sleeveGauge: JumperGauge | undefined,
): JumperInputs | undefined {
  const hasEveryMeasurement = MEASUREMENT_KEYS.every(
    (key) => measurements[key] !== undefined,
  );
  if (!hasEveryMeasurement || !gauge || !sleeveGauge) return undefined;
  return {
    ...(measurements as Record<MeasurementKey, number>),
    gauge,
    sleeveGauge,
  };
}
