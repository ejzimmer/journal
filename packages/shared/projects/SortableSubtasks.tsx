import { useRef } from 'react';
import { useStorageContext } from '../FirebaseContext';
import { DragHandle } from '../drag-and-drop/DragHandle';
import { draggableTypeKey, SortableItem } from '../drag-and-drop/types';
import { useDropTarget } from '../drag-and-drop/useDropTarget';
import { isDraggable } from '../drag-and-drop/utils';
import { useDraggableList } from '../drag-and-drop/useDraggableList';
import { Subtask } from './Subtask';
import { BaseSubtask } from './types';

type SortableSubtasksProps = {
  sortedSubtasks: BaseSubtask[];
  subtasksPath: string;
  dailyGoalProjectPath: string;
};

export function SortableSubtasks({
  sortedSubtasks,
  subtasksPath,
  dailyGoalProjectPath,
}: SortableSubtasksProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const { updateList } = useStorageContext();

  useDropTarget({
    dropTargetRef: listRef,
    canDrop: ({ source }) => isDraggable(source.data),
    getData: () => ({ listId: subtasksPath }),
  });
  useDraggableList({
    listId: subtasksPath,
    canDropSourceOnTarget: (source) =>
      source[draggableTypeKey] === `subtask-${subtasksPath}`,
    getTargetListId: (source) => source.parentId,
    getAxis: () => 'vertical',
  });

  return (
    <ol className="subtasks" aria-label="Subtasks" ref={listRef}>
      {sortedSubtasks.map((subtask, index) => (
        <Subtask
          key={subtask.id}
          subtask={subtask}
          subtasksPath={subtasksPath}
          dailyGoalProjectPath={dailyGoalProjectPath}
          dragHandle={
            <DragHandle
              list={sortedSubtasks}
              index={index}
              onReorder={(subtasks: SortableItem[]) => {
                updateList(subtasksPath, subtasks);
              }}
            />
          }
        />
      ))}
    </ol>
  );
}
