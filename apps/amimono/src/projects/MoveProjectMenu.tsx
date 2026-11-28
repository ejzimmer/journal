import { useId, useRef } from 'react';
import { Tooltip } from 'shared/controls/Tooltip';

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
      <Tooltip label="Move to another list" position="top">
        {(triggerProps) => (
          <button
            {...triggerProps}
            className="card-control"
            popoverTarget={id}
            aria-label="Move to another list"
          >
            <MoveArrowsIcon />
          </button>
        )}
      </Tooltip>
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
