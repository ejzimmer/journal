import {
  convertGauge,
  createGaugeDraft,
  GaugeDraft,
  parseNumber,
} from '../edit/projectDraft';
import { BODY_MEASUREMENT_KEYS, MEASUREMENT_KEYS } from './measurements';
import {
  BlockMeasurement,
  BlockMeasurements,
  BodyMeasurementKey,
  BodyMeasurements,
  PatternGauge,
  MeasurementKey,
  PatternMeasurements,
} from './types';

// Number inputs hold strings so a half-typed value stays as typed.
export type BodyMeasurementsDraft = Record<BodyMeasurementKey, string>;

export type BlockMeasurementDraft = { easeCm: string; totalCm: string };

export type BlockDraft = Partial<Record<MeasurementKey, BlockMeasurementDraft>>;

export type PatternMeasurementsDraft = Partial<Record<MeasurementKey, string>>;

export type PatternGaugeDraft = GaugeDraft & { yarn: string };

function convertNumberToDraft(value: number | undefined) {
  return value === undefined ? '' : String(value);
}

export function createBodyMeasurementsDraft(
  bodyMeasurements?: BodyMeasurements,
): BodyMeasurementsDraft {
  return Object.fromEntries(
    BODY_MEASUREMENT_KEYS.map((key) => [
      key,
      convertNumberToDraft(bodyMeasurements?.measurements?.[key]),
    ]),
  ) as BodyMeasurementsDraft;
}

export function convertBodyMeasurementsDraft(
  draft: BodyMeasurementsDraft,
): Partial<Record<BodyMeasurementKey, number>> {
  return Object.fromEntries(
    BODY_MEASUREMENT_KEYS.map((key) => [key, parseNumber(draft[key])]).filter(
      ([, cm]) => cm !== undefined,
    ),
  );
}

export function createBlockMeasurementDraft(
  measurement: BlockMeasurement = {},
): BlockMeasurementDraft {
  return {
    easeCm: convertNumberToDraft(measurement.easeCm),
    totalCm: convertNumberToDraft(measurement.totalCm),
  };
}

export function createBlockDraft(measurements: BlockMeasurements = {}) {
  return Object.fromEntries(
    Object.entries(measurements).map(([key, measurement]) => [
      key,
      createBlockMeasurementDraft(measurement),
    ]),
  ) as BlockDraft;
}

function convertBlockMeasurementDraft({
  easeCm,
  totalCm,
}: BlockMeasurementDraft): BlockMeasurement {
  return Object.fromEntries(
    Object.entries({
      easeCm: parseNumber(easeCm),
      totalCm: parseNumber(totalCm),
    }).filter(([, cm]) => cm !== undefined),
  );
}

export function areBlockMeasurementsEqual(
  first: BlockMeasurement = {},
  second: BlockMeasurement = {},
) {
  return first.easeCm === second.easeCm && first.totalCm === second.totalCm;
}

export function convertBlockDraft(
  draft: BlockDraft,
  baseMeasurements: BlockMeasurements,
): BlockMeasurements {
  return Object.fromEntries(
    MEASUREMENT_KEYS.flatMap((key) => {
      const measurementDraft = draft[key];
      if (!measurementDraft) return [];
      const measurement = convertBlockMeasurementDraft(measurementDraft);
      const isUnchanged = areBlockMeasurementsEqual(
        measurement,
        baseMeasurements[key],
      );
      return isUnchanged ? [] : [[key, measurement]];
    }),
  );
}

export function createPatternMeasurementsDraft(
  measurements: PatternMeasurements = {},
) {
  return Object.fromEntries(
    Object.entries(measurements).map(([key, cm]) => [
      key,
      convertNumberToDraft(cm),
    ]),
  ) as PatternMeasurementsDraft;
}

export function convertPatternMeasurementsDraft(
  draft: PatternMeasurementsDraft,
  baseMeasurements: PatternMeasurements,
): PatternMeasurements {
  return Object.fromEntries(
    MEASUREMENT_KEYS.flatMap((key) => {
      const value = draft[key];
      if (value === undefined) return [];
      const cm = parseNumber(value);
      return cm === undefined || cm === baseMeasurements[key]
        ? []
        : [[key, cm]];
    }),
  );
}

function createPatternGaugeDraft(gauge?: PatternGauge): PatternGaugeDraft {
  return {
    ...createGaugeDraft(),
    ...(gauge && { id: gauge.id }),
    stitches: convertNumberToDraft(gauge?.stitches),
    rows: convertNumberToDraft(gauge?.rows),
    needleMm: convertNumberToDraft(gauge?.needleMm),
    stitchPattern: gauge?.stitchPattern ?? '',
    yarn: gauge?.yarn ?? '',
  };
}

export function createPatternGaugeDrafts(
  gauges: PatternGauge[],
): PatternGaugeDraft[] {
  return gauges.length > 0
    ? gauges.map(createPatternGaugeDraft)
    : [createPatternGaugeDraft()];
}

export function addPatternGaugeDraft(drafts: PatternGaugeDraft[]) {
  return [...drafts, createPatternGaugeDraft()];
}

function convertPatternGaugeDraft({
  yarn,
  ...gaugeDraft
}: PatternGaugeDraft): Omit<PatternGauge, 'position'> | undefined {
  const gauge = convertGauge(gaugeDraft);
  if (
    gauge?.stitches === undefined ||
    gauge.rows === undefined ||
    gauge.needleMm === undefined
  ) {
    return undefined;
  }
  const trimmedYarn = yarn.trim();
  return {
    id: gauge.id,
    stitches: gauge.stitches,
    rows: gauge.rows,
    needleMm: gauge.needleMm,
    ...(gauge.stitchPattern && { stitchPattern: gauge.stitchPattern }),
    ...(trimmedYarn && { yarn: trimmedYarn }),
  };
}

export function convertPatternGaugeDrafts(
  drafts: PatternGaugeDraft[],
): PatternGauge[] {
  return drafts
    .map(convertPatternGaugeDraft)
    .filter((gauge) => gauge !== undefined)
    .map((gauge, index) => ({ ...gauge, position: index + 1 }));
}
