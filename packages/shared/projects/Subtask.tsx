import { ReactElement } from 'react';
import { Checkbox } from '../controls/Checkbox';
import { useStorageContext } from '../FirebaseContext';
import { EditableText } from '../controls/EditableText';
import { DraggableListItem } from '../drag-and-drop/DraggableListItem';
import { DragPreview } from '../drag-and-drop/DragPreview';
import { draggableTypeKey } from '../drag-and-drop/types';
import { TodayLinkCheckbox } from '../dailyGoals/TodayLinkCheckbox';
import { BaseSubtask } from './types';

type SubtaskProps = {
  subtask: BaseSubtask;
  subtasksPath: string;
  dailyGoalProjectPath: string;
  dragHandle: ReactElement;
};

export function Subtask({
  subtask,
  subtasksPath,
  dailyGoalProjectPath,
  dragHandle,
}: SubtaskProps) {
  const { updateItem, deleteItem } = useStorageContext();

  const updateSubtask = (changes: Partial<BaseSubtask>) => {
    updateItem<BaseSubtask>(subtasksPath, { ...subtask, ...changes });
  };

  const toggleDone = () => {
    updateSubtask({ status: subtask.status === 'done' ? 'ready' : 'done' });
  };

  return (
    <DraggableListItem
      getData={() => ({
        [draggableTypeKey]: `subtask-${subtasksPath}`,
        id: subtask.id,
        parentId: subtasksPath,
      })}
      dragPreview={<DragPreview>{subtask.description}</DragPreview>}
      isDroppable={(data) =>
        draggableTypeKey in data &&
        data[draggableTypeKey] === `subtask-${subtasksPath}`
      }
      allowedEdges={['top', 'bottom']}
      dragHandle={dragHandle}
      className="subtask"
    >
      <Checkbox
        isChecked={subtask.status === 'done'}
        onChange={toggleDone}
        useTickForDone
        aria-label={`${subtask.description} ${subtask.status}`}
      />
      <EditableText
        label={subtask.description}
        value={subtask.description}
        onChange={(description) => updateSubtask({ description })}
        onDelete={() => deleteItem(subtasksPath, subtask)}
        className="subtask-description"
        style={{ fontSize: '1em' }}
      />
      <TodayLinkCheckbox
        projectPath={dailyGoalProjectPath}
        subtaskPath={`${dailyGoalProjectPath}/subtasks/${subtask.id}`}
      />
    </DraggableListItem>
  );
}
