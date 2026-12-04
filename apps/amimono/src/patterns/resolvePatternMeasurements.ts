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
  PatternBlock,
  PatternGauge,
  PatternInputs,
  CustomPattern,
  MeasurementKey,
  PatternBase,
  PatternMeasurements,
} from './types';

export type SavedPatternSets = {
  bodyMeasurements: Record<string, BodyMeasurements>;
  blocks: Record<string, PatternBlock>;
  patterns: Record<string, CustomPattern>;
};

export function findBodyMeasurementsForBlock(
  basedOn: BlockBase,
  sets: SavedPatternSets,
): BodyMeasurements | undefined {
  if (basedOn.type === 'bodyMeasurements') {
    return sets.bodyMeasurements[basedOn.id];
  }
  const block = sets.blocks[basedOn.id];
  return block && findBodyMeasurementsForBlock(block.basedOn, sets);
}

export function resolveBlockBaseMeasurements(
  basedOn: BlockBase,
  sets: SavedPatternSets,
): BlockMeasurements {
  if (basedOn.type === 'bodyMeasurements') return {};
  const block = sets.blocks[basedOn.id];
  return block ? resolveBlockMeasurements(block, sets) : {};
}

function resolveBlockMeasurements(
  block: PatternBlock,
  sets: SavedPatternSets,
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
  block: PatternBlock,
  sets: SavedPatternSets,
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
  sets: SavedPatternSets,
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
  gauge: PatternGauge | undefined,
  sleeveGauge: PatternGauge | undefined,
): PatternInputs | undefined {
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
