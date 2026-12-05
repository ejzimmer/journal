import { getPatternGauges } from './getPatternGauges';
import {
  convertMeasurementsToInputs,
  resolvePatternBaseMeasurements,
  SavedPatternSets,
} from './resolvePatternMeasurements';
import { CustomPattern } from './types';

export function createSavedPatternInputs(
  pattern: CustomPattern,
  sets: SavedPatternSets,
) {
  return convertMeasurementsToInputs(
    resolvePatternBaseMeasurements({ type: 'pattern', id: pattern.id }, sets),
    getPatternGauges(pattern.gauges),
    pattern.stepGauges,
  );
}
