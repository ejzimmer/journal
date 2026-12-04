import { useState } from 'react';
import { IconButton } from 'shared/controls/IconButton';
import { ModalDialog } from 'shared/controls/ModalDialog';
import { ChecklistIcon } from 'shared/icons/Checklist';
import { createSavedPatternInputs } from '../jumpers/createSavedPatternInputs';
import { writeJumperPattern } from '../jumpers/jumperPattern';
import { PatternPieces } from '../jumpers/PatternPieces';
import { SavedJumperSets } from '../jumpers/resolveJumperMeasurements';
import { JumperPattern } from '../jumpers/types';

import './WrittenPatternOverlay.css';

type WrittenPatternOverlayProps = {
  pattern: JumperPattern;
  sets: SavedJumperSets;
};

export function WrittenPatternOverlay({
  pattern,
  sets,
}: WrittenPatternOverlayProps) {
  const [isOpen, setIsOpen] = useState(false);
  const inputs = createSavedPatternInputs(pattern, sets);

  if (!inputs) return null;

  return (
    <>
      <IconButton
        className="card-control"
        label="Show written pattern"
        onClick={() => setIsOpen(true)}
      >
        <ChecklistIcon width="17" />
      </IconButton>
      {isOpen && (
        <ModalDialog
          isOpen
          onCancel={() => setIsOpen(false)}
          className="written-pattern-overlay"
        >
          <h2>{pattern.name}</h2>
          <PatternPieces pieces={writeJumperPattern(inputs)} />
        </ModalDialog>
      )}
    </>
  );
}
