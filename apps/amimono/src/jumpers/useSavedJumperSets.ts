import { useStorageContext } from 'shared/FirebaseContext';
import { SavedJumperSets } from './resolveJumperMeasurements';
import {
  BODY_MEASUREMENTS_KEY,
  BodyMeasurements,
  JUMPER_BLOCKS_KEY,
  JUMPER_PATTERNS_KEY,
  JumperBlock,
  JumperPattern,
} from './types';

export function useSavedJumperSets() {
  const { useValue, setValue } = useStorageContext();
  const { value: bodyMeasurements } = useValue<
    Record<string, BodyMeasurements>
  >(BODY_MEASUREMENTS_KEY);
  const { value: blocks } =
    useValue<Record<string, JumperBlock>>(JUMPER_BLOCKS_KEY);
  const { value: patterns } =
    useValue<Record<string, JumperPattern>>(JUMPER_PATTERNS_KEY);

  const sets: SavedJumperSets = {
    bodyMeasurements: bodyMeasurements ?? {},
    blocks: blocks ?? {},
    patterns: patterns ?? {},
  };

  return {
    sets,
    saveBodyMeasurements: (saved: BodyMeasurements) =>
      setValue(`${BODY_MEASUREMENTS_KEY}/${saved.id}`, saved),
    saveBlock: (block: JumperBlock) =>
      setValue(`${JUMPER_BLOCKS_KEY}/${block.id}`, block),
    savePattern: (pattern: JumperPattern) =>
      setValue(`${JUMPER_PATTERNS_KEY}/${pattern.id}`, pattern),
  };
}
