import { IconButton } from '../controls/IconButton';
import { useAnchoredPopover } from '../controls/useAnchoredPopover';
import { MoveArrowsIcon } from '../icons/MoveArrows';

import './MoveProjectMenu.css';
import { ListWireframeButton } from './ListWireframeButton';
import { ProjectListOption } from './types';

type MoveProjectMenuProps<K extends string> = {
  queues: ProjectListOption<K>[];
  future: ProjectListOption<K>;
  currentList: K;
  onMove: (targetList: K) => void;
  triggerClassName?: string;
};

export function MoveProjectMenu<K extends string>({
  queues,
  future,
  currentList,
  onMove,
  triggerClassName,
}: MoveProjectMenuProps<K>) {
  const { triggerProps, popoverProps, closePopover } = useAnchoredPopover();

  const moveTo = (targetList: K) => {
    closePopover();
    onMove(targetList);
  };

  return (
    <>
      <IconButton
        {...triggerProps}
        className={triggerClassName}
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
          {queues.map((queue) => (
            <ListWireframeButton
              key={queue.key}
              list={queue}
              currentList={currentList}
              onMove={moveTo}
            />
          ))}
        </div>
        <ListWireframeButton
          list={future}
          isFuture
          currentList={currentList}
          onMove={moveTo}
        />
      </div>
    </>
  );
}
