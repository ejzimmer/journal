export const BODY_MEASUREMENTS_KEY = 'bodyMeasurements';
export const PATTERN_BLOCKS_KEY = 'patternBlocks';
export const CUSTOM_PATTERNS_KEY = 'customPatterns';
export const CURRENT_PATTERN_STEPS_KEY = 'currentPatternSteps';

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
export type PatternBlock = {
  id: string;
  name: string;
  basedOn: BlockBase;
  measurements?: BlockMeasurements;
};

export type PatternBase = { type: 'block' | 'pattern'; id: string };

export type PatternMeasurements = Partial<Record<MeasurementKey, number>>;

// A gauge without a stitch pattern was measured in stocking stitch.
export type PatternGauge = {
  id: string;
  position: number;
  stitches: number;
  rows: number;
  needleMm?: number;
  stitchPattern?: string;
  yarn?: string;
};

export type BodyStepKey =
  | 'castOn'
  | 'ribbing'
  | 'straight'
  | 'waistDecreases'
  | 'bustShaping'
  | 'firstArmholeBindOff'
  | 'secondArmholeBindOff'
  | 'armholeBindOffs'
  | 'armholeDecreases'
  | 'knitToNeck'
  | 'neckBindOff'
  | 'neckDecreases'
  | 'knitToShoulders'
  | 'shoulders'
  | 'leaveNeckLive';

export type SleeveStepKey =
  | 'castOn'
  | 'ribbing'
  | 'increases'
  | 'underarmBindOff'
  | 'capDecreases'
  | 'slowCapDecreases'
  | 'capBindOff';

export type HoodStepKey = 'pickUp' | 'increases' | 'shortRows' | 'decreases';

export type PatternStepKey = BodyStepKey | SleeveStepKey | HoodStepKey;

export type PatternPieceKey =
  'back' | 'rightFront' | 'leftFront' | 'sleeves' | 'hood';

export type PatternStepPosition = {
  piece: PatternPieceKey;
  stepId: string;
};

// Steps without a chosen gauge use the pattern's first gauge.
export type StepGaugeIds = Partial<
  Record<PatternPieceKey, Partial<Record<PatternStepKey, string>>>
>;

// A pattern stores only the measurements it changes from its base.
export type CustomPattern = {
  id: string;
  name: string;
  basedOn: PatternBase;
  measurements?: PatternMeasurements;
  gauges?: Record<string, PatternGauge>;
  stepGauges?: StepGaugeIds;
};

export type PatternInputs = Record<MeasurementKey, number> & {
  gauges: PatternGauge[];
  stepGauges: StepGaugeIds;
};

export type PatternStep = {
  id: string;
  key: PatternStepKey;
  text: string;
  gaugeId?: string;
  stitchCount?: number;
};

export type PatternPiece = {
  key: PatternPieceKey;
  name: string;
  steps: PatternStep[];
};
