export const BODY_MEASUREMENTS_KEY = 'bodyMeasurements';
export const JUMPER_BLOCKS_KEY = 'jumperBlocks';
export const JUMPER_PATTERNS_KEY = 'jumperPatterns';

export type EasedMeasurementKey =
  'bust' | 'waist' | 'hips' | 'biceps' | 'wrist' | 'hoodHeight' | 'hoodDepth';

export type GarmentOnlyMeasurementKey =
  | 'crossChest'
  | 'armholeDepth'
  | 'hemToArmhole'
  | 'hoodWidth'
  | 'capTopPercent';

export type MeasurementKey =
  | EasedMeasurementKey
  | GarmentOnlyMeasurementKey
  | 'neckWidth'
  | 'waistToHip'
  | 'wristToUnderarm'
  | 'neckToBackOfHead';

export type BodyMeasurementKey = Exclude<
  MeasurementKey,
  GarmentOnlyMeasurementKey
>;

export type BodyMeasurements = {
  id: string;
  name: string;
  measurements?: Partial<Record<BodyMeasurementKey, number>>;
};

export type BlockMeasurement = {
  easeCm?: number;
  totalCm?: number;
};

export type BlockMeasurements = Partial<
  Record<MeasurementKey, BlockMeasurement>
>;

export type BlockBase = { type: 'bodyMeasurements' | 'block'; id: string };

// A block based on another block stores only the measurements it changes, so
// it follows any later update to the block it was based on.
export type JumperBlock = {
  id: string;
  name: string;
  basedOn: BlockBase;
  measurements?: BlockMeasurements;
};

export type PatternBase = { type: 'block' | 'pattern'; id: string };

export type PatternMeasurements = Partial<Record<MeasurementKey, number>>;

export type JumperGauge = {
  stitches: number;
  rows: number;
  needleMm: number;
  stitchPattern?: string;
  yarn?: string;
};

// A pattern stores only the measurements it changes from its base.
export type JumperPattern = {
  id: string;
  name: string;
  basedOn: PatternBase;
  measurements?: PatternMeasurements;
  gauge?: JumperGauge;
  sleeveGauge?: JumperGauge;
};

export type JumperInputs = Record<MeasurementKey, number> & {
  gauge: JumperGauge;
  sleeveGauge: JumperGauge;
};

export type PatternPiece = {
  name: string;
  steps: string[];
};
