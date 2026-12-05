import { useState } from 'react';
import { Tabs } from 'shared/controls/Tabs';
import { BodyMeasurementsPanel } from './BodyMeasurementsPanel';
import { BlocksPanel } from './BlocksPanel';
import { writePattern } from './writePattern';
import { MeasurementDiagram } from './MeasurementDiagram';
import { PatternPieces } from './PatternPieces';
import { PatternsPanel } from './PatternsPanel';
import { MeasurementKey } from './types';
import { useBlockEditor } from './useBlockEditor';
import { useBodyMeasurementsEditor } from './useBodyMeasurementsEditor';
import { usePatternEditor } from './usePatternEditor';
import { useSavedPatternSets } from './useSavedPatternSets';

import './PatternsTab.css';

type Level = 'bodyMeasurements' | 'blocks' | 'patterns';

const LEVEL_TABS: { id: Level; label: string }[] = [
  { id: 'bodyMeasurements', label: 'Body measurements' },
  { id: 'blocks', label: 'Blocks' },
  { id: 'patterns', label: 'Patterns' },
];

type PatternsTabProps = {
  openedPatternId?: string;
};

export function PatternsTab({ openedPatternId }: PatternsTabProps) {
  const { sets, saveBodyMeasurements, saveBlock, savePattern } =
    useSavedPatternSets();
  const bodyMeasurementsEditor = useBodyMeasurementsEditor(
    sets,
    saveBodyMeasurements,
  );
  const blockEditor = useBlockEditor(sets, saveBlock);
  const patternEditor = usePatternEditor(sets, savePattern, openedPatternId);
  const [level, setLevel] = useState<Level>(
    openedPatternId ? 'patterns' : 'bodyMeasurements',
  );
  const [focusedMeasurement, setFocusedMeasurement] =
    useState<MeasurementKey>('bust');
  const inputs = level === 'patterns' ? patternEditor.inputs : undefined;

  return (
    <div className="patterns-tab">
      <section className="pattern-drafter" aria-label="Pattern drafter">
        <Tabs
          tabs={LEVEL_TABS}
          selectedTab={level}
          onSelectTab={setLevel}
          label="Pattern drafter"
          className="drafter-levels"
        >
          <div className="drafter-layout">
            <div className="drafter-form">
              {level === 'bodyMeasurements' && (
                <BodyMeasurementsPanel
                  editor={bodyMeasurementsEditor}
                  onFocusMeasurement={setFocusedMeasurement}
                />
              )}
              {level === 'blocks' && (
                <BlocksPanel
                  editor={blockEditor}
                  onFocusMeasurement={setFocusedMeasurement}
                />
              )}
              {level === 'patterns' && (
                <PatternsPanel
                  editor={patternEditor}
                  onFocusMeasurement={setFocusedMeasurement}
                />
              )}
            </div>
            <MeasurementDiagram focusedMeasurement={focusedMeasurement} />
          </div>
        </Tabs>
      </section>
      {inputs && (
        <PatternPieces
          pieces={writePattern(inputs)}
          stepGaugeChoice={{
            gauges: patternEditor.gauges,
            onChoose: patternEditor.chooseStepGauge,
          }}
        />
      )}
    </div>
  );
}
