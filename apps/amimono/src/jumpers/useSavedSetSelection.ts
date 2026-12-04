import { useState } from 'react';
import { sortByName } from './sortByName';

export const NEW_SET_ID = 'new';

type NamedSet = { id: string; name: string };

export function useSavedSetSelection<T extends NamedSet>(
  savedById: Record<string, T>,
  initialId?: string,
) {
  const [chosenId, setChosenId] = useState(initialId);
  const savedSets = sortByName(Object.values(savedById));
  const selectedId = chosenId ?? savedSets[0]?.id ?? NEW_SET_ID;
  const selected = savedById[selectedId] as T | undefined;

  return {
    savedSets,
    selectedId,
    selected,
    selectSet: setChosenId,
  };
}
