import './SubtaskList.css';
import { SortableSubtasks } from 'shared/projects/SortableSubtasks';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { createJournalPath } from '../localFirst/amimonoDataShape';
import { PROJECTS_KEY, Subtask } from '../projects/types';
import { AddSubtaskForm } from './AddSubtaskForm';
import { useAddSubtask } from './useAddSubtask';

type SubtaskListProps = {
  projectId: string;
  subtasks: Subtask[];
};

export function SubtaskList({ projectId, subtasks }: SubtaskListProps) {
  const projectPath = `${PROJECTS_KEY}/${projectId}`;
  const subtasksPath = `${projectPath}/subtasks`;
  const addSubtask = useAddSubtask(subtasksPath, subtasks);
  const orderedSubtasks = sortByPosition(subtasks);

  return (
    <div className="subtask-list">
      {orderedSubtasks.length > 0 && (
        <SortableSubtasks
          sortedSubtasks={orderedSubtasks}
          subtasksPath={subtasksPath}
          dailyGoalProjectPath={createJournalPath(projectPath)}
        />
      )}
      <AddSubtaskForm onAdd={addSubtask} />
    </div>
  );
}
