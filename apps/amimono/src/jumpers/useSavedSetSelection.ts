import { useState } from 'react';

export const NEW_SET_ID = 'new';

type NamedSet = { id: string; name: string };

const compareNames = (first: NamedSet, second: NamedSet) =>
  first.name.localeCompare(second.name, undefined, { sensitivity: 'base' });

export function useSavedSetSelection<T extends NamedSet>(
  savedById: Record<string, T>,
) {
  const [chosenId, setChosenId] = useState<string>();
  const savedSets = Object.values(savedById).sort(compareNames);
  const selectedId = chosenId ?? savedSets[0]?.id ?? NEW_SET_ID;
  const selected = savedById[selectedId] as T | undefined;

  return {
    savedSets,
    selectedId,
    selected,
    selectSet: setChosenId,
  };
}
