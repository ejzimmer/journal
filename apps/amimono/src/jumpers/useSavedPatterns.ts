import { useStorageContext } from 'shared/FirebaseContext';
import { sortByName } from './sortByName';
import { JUMPER_PATTERNS_KEY, JumperPattern } from './types';

export function useSavedPatterns() {
  const { useValue } = useStorageContext();
  const { value: patterns } =
    useValue<Record<string, JumperPattern>>(JUMPER_PATTERNS_KEY);

  return sortByName(Object.values(patterns ?? {}));
}
