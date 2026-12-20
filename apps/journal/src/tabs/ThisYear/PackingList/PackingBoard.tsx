import { AnchoredPopoverProps } from 'shared/controls/useAnchoredPopover';
import { XIcon } from 'shared/icons/X';
import { CalendarTask } from '../../../types';
import { AddPackingItemForm } from './AddPackingItemForm';
import { PackingColumn } from './PackingColumn';
import { PACKING_STAGES } from './packingTypes';
import { usePackingList } from './usePackingList';

import './PackingBoard.css';

type PackingBoardProps = {
  trip: CalendarTask;
  popoverProps: AnchoredPopoverProps;
  onToggle: (isOpen: boolean) => void;
};

export function PackingBoard({
  trip,
  popoverProps,
  onToggle,
}: PackingBoardProps) {
  const { items, addItem, setPacked, moveToNextStage, renameItem, deleteItem } =
    usePackingList(trip);
  const allItems = Object.values(items);
  const leftToPackCount = allItems.filter((item) => !item.isPacked).length;

  return (
    <div
      {...popoverProps}
      className="packing-board"
      aria-label={`${trip.description} packing list`}
      onToggle={(event) => onToggle(event.newState === 'open')}
    >
      <button
        type="button"
        className="packing-board-close"
        aria-label={`Close ${trip.description} packing list`}
        popoverTarget={popoverProps.id}
        popoverTargetAction="hide"
      >
        <XIcon width="14px" />
      </button>
      <output className="packing-left-count" aria-label="Left to pack">
        {leftToPackCount}
      </output>
      {PACKING_STAGES.map((stage) => (
        <PackingColumn
          key={stage}
          stage={stage}
          items={allItems.filter((item) => item.stage === stage)}
          onPackedChange={setPacked}
          onMove={moveToNextStage}
          onRename={renameItem}
          onDelete={deleteItem}
        >
          {stage === 'now' && <AddPackingItemForm onAdd={addItem} />}
        </PackingColumn>
      ))}
    </div>
  );
}
