import { useState } from 'react';
import { Tabs } from 'shared/controls/Tabs';
import { useJumperPatternNavigation } from '../navigation/JumperPatternNavigation';
import { BodyMeasurementsPanel } from './BodyMeasurementsPanel';
import { BlocksPanel } from './BlocksPanel';
import { writeJumperPattern } from './jumperPattern';
import { MeasurementDiagram } from './MeasurementDiagram';
import { PatternPieces } from './PatternPieces';
import { PatternsPanel } from './PatternsPanel';
import { MeasurementKey } from './types';
import { useBlockEditor } from './useBlockEditor';
import { useBodyMeasurementsEditor } from './useBodyMeasurementsEditor';
import { usePatternEditor } from './usePatternEditor';
import { useSavedJumperSets } from './useSavedJumperSets';

import './JumpersTab.css';

type Level = 'bodyMeasurements' | 'blocks' | 'patterns';

const LEVEL_TABS: { id: Level; label: string }[] = [
  { id: 'bodyMeasurements', label: 'Body measurements' },
  { id: 'blocks', label: 'Blocks' },
  { id: 'patterns', label: 'Patterns' },
];

export function JumpersTab() {
  const { sets, saveBodyMeasurements, saveBlock, savePattern } =
    useSavedJumperSets();
  const { openedJumperPatternId } = useJumperPatternNavigation();
  const bodyMeasurementsEditor = useBodyMeasurementsEditor(
    sets,
    saveBodyMeasurements,
  );
  const blockEditor = useBlockEditor(sets, saveBlock);
  const patternEditor = usePatternEditor(
    sets,
    savePattern,
    openedJumperPatternId,
  );
  const [level, setLevel] = useState<Level>(
    openedJumperPatternId ? 'patterns' : 'bodyMeasurements',
  );
  const [focusedMeasurement, setFocusedMeasurement] =
    useState<MeasurementKey>('bust');
  const inputs = level === 'patterns' ? patternEditor.inputs : undefined;

  return (
    <div className="jumpers-tab">
      <section className="jumper-drafter" aria-label="Jumper drafter">
        <Tabs
          tabs={LEVEL_TABS}
          selectedTab={level}
          onSelectTab={setLevel}
          label="Jumper drafter"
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
      {inputs && <PatternPieces pieces={writeJumperPattern(inputs)} />}
    </div>
  );
}
