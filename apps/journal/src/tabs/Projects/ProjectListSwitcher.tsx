import { MoveProjectMenu } from 'shared/projects/MoveProjectMenu';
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
  return (
    <MoveProjectMenu triggerClassName={triggerClassName}>
      {(closeMenu) =>
        PROJECT_LISTS.map((list) => (
          <ListWireframe
            key={list.key}
            list={list}
            isCurrent={list.key === currentList}
            onMove={(place) => {
              closeMenu();
              onMove(list.key, place);
            }}
          />
        ))
      }
    </MoveProjectMenu>
  );
}
