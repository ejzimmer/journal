import { useStoredState } from './useStoredState';

export function useStoredFlag(key: string) {
  const [storedValue, setStoredValue] = useStoredState<true>(key);

  const setFlag = (isSet: boolean) => setStoredValue(isSet ? true : undefined);

  return [storedValue === true, setFlag] as const;
}
