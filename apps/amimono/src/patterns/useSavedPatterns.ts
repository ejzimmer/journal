import { useStorageContext } from 'shared/FirebaseContext';
import { sortByName } from './sortByName';
import { CUSTOM_PATTERNS_KEY, CustomPattern } from './types';

export function useSavedPatterns() {
  const { useValue } = useStorageContext();
  const { value: patterns } =
    useValue<Record<string, CustomPattern>>(CUSTOM_PATTERNS_KEY);

  return sortByName(Object.values(patterns ?? {}));
}
