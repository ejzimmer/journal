import {
  BodyMeasurementKey,
  EasedMeasurementKey,
  GarmentOnlyMeasurementKey,
  MeasurementKey,
} from './types';

type MeasurementDetails = {
  label: string;
  description: string;
  guide?: string;
  unit: 'cm' | '%';
};

export const MEASUREMENTS: Record<MeasurementKey, MeasurementDetails> = {
  bust: {
    label: 'Bust',
    description: 'Full bust, all the way round',
    guide: 'Ease −5cm+, 0–5cm average',
    unit: 'cm',
  },
  waist: {
    label: 'Waist',
    description: 'Narrowest point, all the way round',
    guide: 'Ease 7.5cm+, 10–15cm average',
    unit: 'cm',
  },
  hips: {
    label: 'Hips',
    description: 'At the hem, all the way round',
    guide: 'Ease 5cm+',
    unit: 'cm',
  },
  neckWidth: {
    label: 'Neck width',
    description: 'Across the back neck, between the shoulders',
    unit: 'cm',
  },
  crossChest: {
    label: 'Cross chest',
    description: 'Between the sleeves',
    unit: 'cm',
  },
  armholeDepth: {
    label: 'Armhole depth',
    description: 'Top of the shoulder down to the underarm',
    unit: 'cm',
  },
  hemToArmhole: {
    label: 'Hem to armhole',
    description: 'Up the side, hem to underarm',
    unit: 'cm',
  },
  waistToHip: {
    label: 'Waist to hip',
    description: 'Up the side, hem to waist',
    unit: 'cm',
  },
  biceps: {
    label: 'Biceps',
    description: 'Round the top of the sleeve, at the underarm',
    guide: 'Ease 2.5cm+',
    unit: 'cm',
  },
  wrist: {
    label: 'Wrist',
    description: 'Round the cuff',
    guide: 'Ease 5–10cm',
    unit: 'cm',
  },
  wristToUnderarm: {
    label: 'Wrist to underarm',
    description: 'Along the underside of the sleeve',
    unit: 'cm',
  },
  capTopPercent: {
    label: 'Sleeve cap top',
    description: 'Flat top of the sleeve cap',
    guide: '25–40% of biceps',
    unit: '%',
  },
  hoodHeight: {
    label: 'Hood height',
    description: 'Side of the neck up over the head, halved',
    unit: 'cm',
  },
  hoodDepth: {
    label: 'Hood depth',
    description: 'Forehead to the base of the back neck',
    unit: 'cm',
  },
  neckToBackOfHead: {
    label: 'Neck to back of head',
    description: 'Neck up to the widest part of the hood',
    unit: 'cm',
  },
  hoodWidth: {
    label: 'Hood width',
    description: 'Hood laid flat, at its widest',
    unit: 'cm',
  },
};

export const MEASUREMENT_GROUPS: { title: string; keys: MeasurementKey[] }[] = [
  {
    title: 'Body',
    keys: [
      'bust',
      'waist',
      'hips',
      'neckWidth',
      'crossChest',
      'armholeDepth',
      'hemToArmhole',
      'waistToHip',
    ],
  },
  {
    title: 'Sleeves',
    keys: ['biceps', 'wrist', 'wristToUnderarm', 'capTopPercent'],
  },
  {
    title: 'Hood',
    keys: ['hoodHeight', 'hoodDepth', 'neckToBackOfHead', 'hoodWidth'],
  },
];

export const MEASUREMENT_KEYS = MEASUREMENT_GROUPS.flatMap(({ keys }) => keys);

const EASED_MEASUREMENT_KEYS: EasedMeasurementKey[] = [
  'bust',
  'waist',
  'hips',
  'biceps',
  'wrist',
  'hoodHeight',
  'hoodDepth',
];

const GARMENT_ONLY_MEASUREMENT_KEYS: GarmentOnlyMeasurementKey[] = [
  'crossChest',
  'armholeDepth',
  'hemToArmhole',
  'hoodWidth',
  'capTopPercent',
];

export function isEasedMeasurement(
  key: MeasurementKey,
): key is EasedMeasurementKey {
  return (EASED_MEASUREMENT_KEYS as MeasurementKey[]).includes(key);
}

export function isBodyMeasurement(
  key: MeasurementKey,
): key is BodyMeasurementKey {
  return !(GARMENT_ONLY_MEASUREMENT_KEYS as MeasurementKey[]).includes(key);
}

export const BODY_MEASUREMENT_KEYS = MEASUREMENT_KEYS.filter(isBodyMeasurement);
