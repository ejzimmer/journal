import { useState } from 'react';

function readStoredValue<T>(key: string): T | undefined {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? undefined : JSON.parse(stored);
  } catch {
    return undefined;
  }
}

function storeValue<T>(key: string, value: T | undefined) {
  try {
    if (value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Storage can be unavailable (private browsing) or full; the value then
    // lasts only until the page closes.
  }
}

// State that this device remembers between visits. Setting it to undefined
// forgets it.
export function useStoredState<T>(key: string) {
  const [value, setValue] = useState(() => readStoredValue<T>(key));

  const setAndStoreValue = (newValue: T | undefined) => {
    setValue(newValue);
    storeValue(key, newValue);
  };

  return [value, setAndStoreValue] as const;
}
