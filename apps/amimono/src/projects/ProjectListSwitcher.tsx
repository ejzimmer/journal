import { MoveProjectMenu } from 'shared/projects/MoveProjectMenu';

import './ProjectListSwitcher.css';
import { ListWireframeButton } from './ListWireframeButton';
import { LIST_OPTIONS } from './projectTypes';
import { ListKey } from './types';

type ProjectListSwitcherProps = {
  currentList: ListKey;
  onMove: (targetList: ListKey) => void;
  triggerClassName: string;
};

export function ProjectListSwitcher({
  currentList,
  onMove,
  triggerClassName,
}: ProjectListSwitcherProps) {
  return (
    <MoveProjectMenu triggerClassName={triggerClassName}>
      {(closeMenu) => {
        const moveTo = (targetList: ListKey) => {
          closeMenu();
          onMove(targetList);
        };

        return (
          <div className="amimono-list-switcher">
            <div className="queue-wireframes">
              {[LIST_OPTIONS.priority, LIST_OPTIONS.portable].map((queue) => (
                <ListWireframeButton
                  key={queue.key}
                  list={queue}
                  currentList={currentList}
                  onMove={moveTo}
                />
              ))}
            </div>
            <ListWireframeButton
              list={LIST_OPTIONS.future}
              isFuture
              currentList={currentList}
              onMove={moveTo}
            />
          </div>
        );
      }}
    </MoveProjectMenu>
  );
}
