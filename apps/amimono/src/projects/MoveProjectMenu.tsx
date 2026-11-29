import { useId, useRef } from 'react';
import { IconButton } from 'shared/controls/IconButton';

import './MoveProjectMenu.css';
import { MoveArrowsIcon } from '../icons/MoveArrowsIcon';
import { ListWireframeButton } from './ListWireframeButton';
import { ListKey } from './types';

type MoveProjectMenuProps = {
  currentList: ListKey;
  onMove: (targetList: ListKey) => void;
};

export function MoveProjectMenu({ currentList, onMove }: MoveProjectMenuProps) {
  const id = useId();
  const popoverRef = useRef<HTMLDivElement>(null);

  const moveTo = (targetList: ListKey) => {
    popoverRef.current?.hidePopover();
    onMove(targetList);
  };

  return (
    <>
      <IconButton
        className="card-control"
        popoverTarget={id}
        label="Move to another list"
      >
        <MoveArrowsIcon />
      </IconButton>
      <div
        id={id}
        ref={popoverRef}
        className="move-project-menu"
        popover="auto"
        role="group"
        aria-label="Move to list"
      >
        <div className="queue-wireframes">
          <ListWireframeButton
            listKey="priority"
            currentList={currentList}
            onMove={moveTo}
          />
          <ListWireframeButton
            listKey="portable"
            currentList={currentList}
            onMove={moveTo}
          />
        </div>
        <ListWireframeButton
          listKey="future"
          currentList={currentList}
          onMove={moveTo}
        />
      </div>
    </>
  );
}
