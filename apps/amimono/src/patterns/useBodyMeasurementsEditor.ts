import { useState } from 'react';
import {
  BodyMeasurementsDraft,
  convertBodyMeasurementsDraft,
  createBodyMeasurementsDraft,
} from './patternDrafts';
import { BODY_MEASUREMENT_KEYS } from './measurements';
import { SavedPatternSets } from './resolvePatternMeasurements';
import { BodyMeasurements } from './types';
import { useSavedSetSelection } from './useSavedSetSelection';

export function useBodyMeasurementsEditor(
  sets: SavedPatternSets,
  saveBodyMeasurements: (bodyMeasurements: BodyMeasurements) => void,
) {
  const { savedSets, selectedId, selected, selectSet } = useSavedSetSelection(
    sets.bodyMeasurements,
  );
  const [editedDraft, setDraft] = useState<BodyMeasurementsDraft>();
  const draft = editedDraft ?? createBodyMeasurementsDraft(selected);
  const measurements = convertBodyMeasurementsDraft(draft);
  const isChanged = BODY_MEASUREMENT_KEYS.some(
    (key) => measurements[key] !== selected?.measurements?.[key],
  );

  const selectBodyMeasurements = (id: string) => {
    selectSet(id);
    setDraft(undefined);
  };

  return {
    savedSets,
    selectedId,
    selected,
    selectBodyMeasurements,
    draft,
    setDraft,
    isChanged,
    updateSelected: () => {
      if (!selected) return;
      saveBodyMeasurements({ ...selected, measurements });
      setDraft(undefined);
    },
    saveAsNew: (name: string) => {
      const id = crypto.randomUUID();
      saveBodyMeasurements({ id, name, measurements });
      selectBodyMeasurements(id);
    },
  };
}
