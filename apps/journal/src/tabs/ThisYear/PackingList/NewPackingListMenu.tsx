import { AnchoredPopoverProps } from 'shared/controls/useAnchoredPopover';
import { useStorageContext } from 'shared/FirebaseContext';
import { formatDayAndMonth } from 'shared/dates';
import { PlusIcon } from 'shared/icons/Plus';
import { PACKING_KEY, PackingList } from './packingTypes';

import './NewPackingListMenu.css';

type NewPackingListMenuProps = {
  popoverProps: AnchoredPopoverProps;
  onToggle: (isOpen: boolean) => void;
  onChoose: (listToCopy?: PackingList) => void;
};

export function NewPackingListMenu({
  popoverProps,
  onToggle,
  onChoose,
}: NewPackingListMenuProps) {
  const { useValue } = useStorageContext();
  const { value: lists } = useValue<Record<string, PackingList>>(PACKING_KEY);
  const pastLists = Object.values(lists ?? {}).sort((first, second) =>
    Temporal.PlainDate.compare(second.dueDate, first.dueDate),
  );

  return (
    <div
      {...popoverProps}
      className="new-packing-list-menu"
      role="menu"
      onToggle={(event) => onToggle(event.newState === 'open')}
    >
      <button
        type="button"
        role="menuitem"
        aria-label="New list"
        onClick={() => onChoose()}
      >
        <span className="trip-icon">
          <PlusIcon width="12px" />
        </span>
      </button>
      {pastLists.map((list) => (
        <button
          key={list.id}
          type="button"
          role="menuitem"
          onClick={() => onChoose(list)}
        >
          <span className="trip-icon">✈️</span>
          {list.description}
          <span className="trip-date">{formatDayAndMonth(list.dueDate)}</span>
        </button>
      ))}
    </div>
  );
}
