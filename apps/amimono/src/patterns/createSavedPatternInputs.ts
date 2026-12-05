import { listPatternGauges } from './listPatternGauges';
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
    listPatternGauges(pattern.gauges),
    pattern.stepGauges,
  );
}
