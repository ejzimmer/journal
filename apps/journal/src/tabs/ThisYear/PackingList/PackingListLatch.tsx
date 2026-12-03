import { useEffect, useRef, useState } from 'react';
import { useAnchoredPopover } from 'shared/controls/useAnchoredPopover';
import { ChecklistIcon } from 'shared/icons/Checklist';
import { CalendarTask } from '../../../types';
import { LatchButton } from '../TaskPills/LatchButton';
import { copyItemsToPackAgain } from './packingItems';
import { PackingList } from './packingTypes';
import { NewPackingListMenu } from './NewPackingListMenu';
import { PackingBoard } from './PackingBoard';
import { usePackingList } from './usePackingList';

import './PackingListLatch.css';

type PackingListLatchProps = { trip: CalendarTask };

export function PackingListLatch({ trip }: PackingListLatchProps) {
  const { list, saveItems } = usePackingList(trip);
  const board = useAnchoredPopover();
  const menu = useAnchoredPopover();
  const latchRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isWaitingToOpenBoard, setIsWaitingToOpenBoard] = useState(false);

  useEffect(() => {
    if (isWaitingToOpenBoard && list && latchRef.current) {
      board.reopenPopover(latchRef.current);
      setIsWaitingToOpenBoard(false);
    }
  }, [isWaitingToOpenBoard, list, board]);

  const createList = (listToCopy?: PackingList) => {
    menu.closePopover();
    saveItems(copyItemsToPackAgain(listToCopy?.items ?? {}));
    setIsWaitingToOpenBoard(true);
  };

  return (
    <>
      <LatchButton
        ref={latchRef}
        label={`${trip.description} packing list`}
        isPressed={isOpen}
        popoverTarget={
          list
            ? board.triggerProps.popoverTarget
            : menu.triggerProps.popoverTarget
        }
        className="packing-list-latch"
      >
        <ChecklistIcon width="15px" />
      </LatchButton>
      {list ? (
        <PackingBoard
          trip={trip}
          popoverProps={board.popoverProps}
          onToggle={setIsOpen}
        />
      ) : (
        <NewPackingListMenu
          popoverProps={menu.popoverProps}
          onToggle={setIsOpen}
          onChoose={createList}
        />
      )}
    </>
  );
}
