import { useCallback, useMemo } from 'react';
import { useStorageContext } from 'shared/FirebaseContext';
import { PlusIcon } from 'shared/icons/Plus';
import { SortIcon } from 'shared/icons/Sort';
import { SortableSubtasks } from 'shared/projects/SortableSubtasks';
import { AddSubtaskForm } from './AddSubtaskForm';
import { PROJECTS_KEY, ProjectSubtask, ProjectDetails } from '../../types';
import { getSubtasksKey } from './utils';
import {
  getNextPosition,
  renumberPositions,
  sortByPosition,
} from 'shared/drag-and-drop/utils';
import { Drawer } from 'shared/drawer/Drawer';
import { useFormToggle } from 'shared/controls/useFormToggle';

type SubtasksProps = {
  projectId: string;
  isVisible: boolean;
};

export function SubtaskList({ projectId, isVisible }: SubtasksProps) {
  const { isFormOpen, triggerRef, toggleForm } = useFormToggle();
  const subtasksKey = getSubtasksKey(projectId);

  const { useValue, addItem, updateList } = useStorageContext();
  const { value } = useValue<Record<string, ProjectSubtask>>(subtasksKey);
  const subtasks = useMemo(() => (value ? Object.values(value) : []), [value]);
  const { value: project } = useValue<ProjectDetails>(
    `${PROJECTS_KEY}/${projectId}`,
  );

  const onAddTask = (description: string) => {
    if (!project) return;

    addItem<ProjectSubtask>(subtasksKey, {
      description,
      status: 'ready',
      category: project.category,
      position: getNextPosition(subtasks),
    });
  };

  const sortedTasks = useMemo(() => sortByPosition(subtasks), [subtasks]);

  const hasUnsortedDoneTasks = sortedTasks.some(
    (task, index) =>
      index > 0 &&
      task.status !== 'done' &&
      sortedTasks[index - 1].status === 'done',
  );

  const onSortDoneToEnd = useCallback(() => {
    const reordered = renumberPositions(
      sortedTasks.toSorted(
        (a, b) => Number(a.status === 'done') - Number(b.status === 'done'),
      ),
    );

    updateList<ProjectSubtask>(subtasksKey, reordered);
  }, [sortedTasks, subtasksKey, updateList]);

  if (!project) {
    return null;
  }

  return (
    <Drawer isOpen={isVisible} className="subtasks-section">
      <SortableSubtasks
        sortedSubtasks={sortedTasks}
        subtasksPath={subtasksKey}
        dailyGoalProjectPath={`${PROJECTS_KEY}/${projectId}`}
      />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          paddingInline: '12px',
          paddingBlockEnd: '8px',
        }}
      >
        <AddSubtaskForm isFormVisible={isFormOpen} onAddSubtask={onAddTask} />
        <button
          ref={triggerRef}
          className={`icon ghost show-form ${isFormOpen ? 'form-visible' : ''}`}
          aria-label="Add subtask"
          onClick={toggleForm}
          style={{ alignSelf: 'baseline' }}
        >
          <PlusIcon width="16px" colour="var(--action-colour)" />
        </button>
        {hasUnsortedDoneTasks && (
          <button
            className="icon ghost sort-done-to-end"
            onClick={onSortDoneToEnd}
            title="Move done subtasks to the end"
            aria-label="Move done subtasks to the end"
            style={{ alignSelf: 'baseline' }}
          >
            <SortIcon width="16px" colour="var(--action-colour)" />
          </button>
        )}
      </div>
    </Drawer>
  );
}
