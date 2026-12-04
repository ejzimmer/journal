import { BodyMeasurementsForm } from './BodyMeasurementsForm';
import { SavedSetToolbar } from './SavedSetToolbar';
import { MeasurementKey } from './types';
import { useBodyMeasurementsEditor } from './useBodyMeasurementsEditor';
import { NEW_SET_ID } from './useSavedSetSelection';

type BodyMeasurementsPanelProps = {
  editor: ReturnType<typeof useBodyMeasurementsEditor>;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function BodyMeasurementsPanel({
  editor,
  onFocusMeasurement,
}: BodyMeasurementsPanelProps) {
  const isNew = editor.selectedId === NEW_SET_ID;

  return (
    <>
      <SavedSetToolbar
        label="Body measurements"
        newSetLabel="New person"
        noun="person"
        savedSets={editor.savedSets}
        selectedId={editor.selectedId}
        onSelect={editor.selectBodyMeasurements}
        canUpdate={!isNew && editor.isChanged}
        onUpdate={editor.updateSelected}
        canSaveAsNew={isNew}
        onSaveAsNew={editor.saveAsNew}
      />
      <BodyMeasurementsForm
        draft={editor.draft}
        onChange={editor.setDraft}
        onFocusMeasurement={onFocusMeasurement}
      />
    </>
  );
}
