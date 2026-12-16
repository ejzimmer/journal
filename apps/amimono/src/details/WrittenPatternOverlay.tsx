import { IconButton } from 'shared/controls/IconButton';
import { ModalDialog } from 'shared/controls/ModalDialog';
import { ChecklistIcon } from 'shared/icons/Checklist';
import { createSavedPatternInputs } from '../patterns/createSavedPatternInputs';
import { writePattern } from '../patterns/writePattern';
import { TrackedPatternPieces } from '../patterns/TrackedPatternPieces';
import { SavedPatternSets } from '../patterns/resolvePatternMeasurements';
import { CustomPattern } from '../patterns/types';
import { useStoredFlag } from '../storage/useStoredFlag';

import './WrittenPatternOverlay.css';

type WrittenPatternOverlayProps = {
  projectId: string;
  pattern: CustomPattern;
  sets: SavedPatternSets;
};

export function WrittenPatternOverlay({
  projectId,
  pattern,
  sets,
}: WrittenPatternOverlayProps) {
  const [isOpen, setIsOpen] = useStoredFlag(
    `writtenPattern:${pattern.id}:open`,
  );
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
          <TrackedPatternPieces
            projectId={projectId}
            pieces={writePattern(inputs)}
          />
        </ModalDialog>
      )}
    </>
  );
}
