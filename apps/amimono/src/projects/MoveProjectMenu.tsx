import { IconButton } from 'shared/controls/IconButton';
import { useAnchoredPopover } from 'shared/controls/useAnchoredPopover';

import './MoveProjectMenu.css';
import { MoveArrowsIcon } from '../icons/MoveArrowsIcon';
import { ListWireframeButton } from './ListWireframeButton';
import { ListKey } from './types';

type MoveProjectMenuProps = {
  currentList: ListKey;
  onMove: (targetList: ListKey) => void;
};

export function MoveProjectMenu({ currentList, onMove }: MoveProjectMenuProps) {
  const { triggerProps, popoverProps, closePopover } = useAnchoredPopover();

  const moveTo = (targetList: ListKey) => {
    closePopover();
    onMove(targetList);
  };

  return (
    <>
      <IconButton
        {...triggerProps}
        className="card-control"
        label="Move to another list"
      >
        <MoveArrowsIcon />
      </IconButton>
      <div
        {...popoverProps}
        className="move-project-menu"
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
