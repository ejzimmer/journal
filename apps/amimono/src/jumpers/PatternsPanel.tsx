import { BasedOnPicker } from './BasedOnPicker';
import { PatternGaugeFields } from './PatternGaugeFields';
import { PatternMeasurementsForm } from './PatternMeasurementsForm';
import { SavedSetToolbar } from './SavedSetToolbar';
import { MeasurementKey } from './types';
import { usePatternEditor } from './usePatternEditor';
import { NEW_SET_ID } from './useSavedSetSelection';

type PatternsPanelProps = {
  editor: ReturnType<typeof usePatternEditor>;
  onFocusMeasurement: (key: MeasurementKey) => void;
};

export function PatternsPanel({
  editor,
  onFocusMeasurement,
}: PatternsPanelProps) {
  const isNew = editor.selectedId === NEW_SET_ID;

  return (
    <>
      <SavedSetToolbar
        label="Patterns"
        newSetLabel="New pattern"
        noun="pattern"
        savedSets={editor.savedSets}
        selectedId={editor.selectedId}
        onSelect={editor.selectPattern}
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
      <PatternMeasurementsForm
        values={editor.values}
        isChanged={editor.isMeasurementChanged}
        onChange={editor.setMeasurement}
        onReset={editor.resetMeasurement}
        onFocusMeasurement={onFocusMeasurement}
      />
      <h3 className="measurement-group-title">Gauge per 10cm</h3>
      <PatternGaugeFields
        label="Body"
        gauge={editor.gaugeDrafts.gauge}
        onChange={(gauge) => editor.setGaugeDraft('gauge', gauge)}
      />
      <PatternGaugeFields
        label="Sleeves"
        gauge={editor.gaugeDrafts.sleeveGauge}
        onChange={(gauge) => editor.setGaugeDraft('sleeveGauge', gauge)}
      />
    </>
  );
}
