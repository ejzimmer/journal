import { BasedOnPicker } from './BasedOnPicker';
import { BlockMeasurementsForm } from './BlockMeasurementsForm';
import { SavedSetToolbar } from './SavedSetToolbar';
import { MeasurementKey } from './types';
import { useBlockEditor } from './useBlockEditor';
import { NEW_SET_ID } from './useSavedSetSelection';

type BlocksPanelProps = {
  editor: ReturnType<typeof useBlockEditor>;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function BlocksPanel({ editor, onFocusMeasurement }: BlocksPanelProps) {
  const isNew = editor.selectedId === NEW_SET_ID;

  return (
    <>
      <SavedSetToolbar
        label="Blocks"
        newSetLabel="New block"
        noun="block"
        savedSets={editor.savedSets}
        selectedId={editor.selectedId}
        onSelect={editor.selectBlock}
        canUpdate={!isNew && editor.isChanged}
        onUpdate={editor.updateSelected}
        canSaveAsNew={!!editor.basedOn}
        onSaveAsNew={editor.saveAsNew}
      />
      <BasedOnPicker
        options={editor.baseOptions}
        basedOn={editor.basedOn}
        canChoose={isNew}
        onChoose={editor.chooseNewBase}
      />
      <BlockMeasurementsForm
        bodyMeasurements={editor.bodyMeasurements}
        describeRow={editor.describeRow}
        onChangeRow={editor.setRowDraft}
        onResetRow={editor.resetRow}
        onFocusMeasurement={onFocusMeasurement}
      />
    </>
  );
}
