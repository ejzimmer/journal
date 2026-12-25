import { IconButton } from 'shared/controls/IconButton';
import { useAnchoredPopover } from 'shared/controls/useAnchoredPopover';
import { MoveArrowsIcon } from 'shared/icons/MoveArrows';
import { ProjectStatus } from '../../types';

import './ProjectListSwitcher.css';
import { ListWireframe } from './ListWireframe';
import { ListPlace, PROJECT_LISTS } from './projectLists';

type ProjectListSwitcherProps = {
  currentList: ProjectStatus;
  onMove: (list: ProjectStatus, place: ListPlace) => void;
  triggerClassName: string;
};

export function ProjectListSwitcher({
  currentList,
  onMove,
  triggerClassName,
}: ProjectListSwitcherProps) {
  const { triggerProps, popoverProps, closePopover } = useAnchoredPopover();

  const moveTo = (list: ProjectStatus, place: ListPlace) => {
    closePopover();
    onMove(list, place);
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
        className="project-list-switcher"
        role="group"
        aria-label="Move to list"
      >
        {PROJECT_LISTS.map((list) => (
          <ListWireframe
            key={list.key}
            list={list}
            isCurrent={list.key === currentList}
            onMove={(place) => moveTo(list.key, place)}
          />
        ))}
      </div>
    </>
  );
}
