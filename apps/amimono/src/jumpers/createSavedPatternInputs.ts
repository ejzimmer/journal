import {
  convertMeasurementsToInputs,
  resolvePatternBaseMeasurements,
  SavedJumperSets,
} from './resolveJumperMeasurements';
import { JumperPattern } from './types';

export function createSavedPatternInputs(
  pattern: JumperPattern,
  sets: SavedJumperSets,
) {
  return convertMeasurementsToInputs(
    resolvePatternBaseMeasurements({ type: 'pattern', id: pattern.id }, sets),
    pattern.gauge,
    pattern.sleeveGauge,
  );
}
