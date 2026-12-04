import { useStorageContext } from 'shared/FirebaseContext';
import { SavedPatternSets } from './resolvePatternMeasurements';
import {
  BODY_MEASUREMENTS_KEY,
  BodyMeasurements,
  PATTERN_BLOCKS_KEY,
  CUSTOM_PATTERNS_KEY,
  PatternBlock,
  CustomPattern,
} from './types';

export function useSavedPatternSets() {
  const { useValue, setValue } = useStorageContext();
  const { value: bodyMeasurements } = useValue<
    Record<string, BodyMeasurements>
  >(BODY_MEASUREMENTS_KEY);
  const { value: blocks } =
    useValue<Record<string, PatternBlock>>(PATTERN_BLOCKS_KEY);
  const { value: patterns } =
    useValue<Record<string, CustomPattern>>(CUSTOM_PATTERNS_KEY);

  const sets: SavedPatternSets = {
    bodyMeasurements: bodyMeasurements ?? {},
    blocks: blocks ?? {},
    patterns: patterns ?? {},
  };

  return {
    sets,
    saveBodyMeasurements: (saved: BodyMeasurements) =>
      setValue(`${BODY_MEASUREMENTS_KEY}/${saved.id}`, saved),
    saveBlock: (block: PatternBlock) =>
      setValue(`${PATTERN_BLOCKS_KEY}/${block.id}`, block),
    savePattern: (pattern: CustomPattern) =>
      setValue(`${CUSTOM_PATTERNS_KEY}/${pattern.id}`, pattern),
  };
}
