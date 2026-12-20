import { AnchoredPopoverProps } from 'shared/controls/useAnchoredPopover';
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

  return (
    <div
      {...popoverProps}
      className="packing-board"
      aria-label={`${trip.description} packing list`}
      onToggle={(event) => onToggle(event.newState === 'open')}
    >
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
