import { CSSProperties } from 'react';
import { getToday } from 'shared/dates';
import { useFormToggle } from 'shared/controls/useFormToggle';
import { useStorageContext } from 'shared/FirebaseContext';
import { WEEKLY_KEY, WeeklyTask } from '../../../types';
import { DoneMenu } from '../../Todo/ThisWeek/DoneMenu';
import { CompletedDates } from '../../Todo/ThisWeek/CompletedDates';
import { getWeeklyProgress } from '../../Todo/ThisWeek/weeklyProgress';
import {
  getMostRecentlyDone,
  isRestingToday,
  removeMostRecentlyDone,
} from '../../Todo/ThisWeek/utils';
import { BubbleMeter } from './BubbleMeter';
import { WeeklyTaskEditor } from './WeeklyTaskEditor';
import { StaysHomeLatch } from './StaysHomeLatch';
import { RestDayLatch } from './RestDayLatch';
import { isAwayFromHome } from '../../Todo/DueDate/isTravellingToday';
import { useIsTravelling } from '../../Todo/DueDate/useIsTravelling';

import './TaskPills.css';
import './WeeklyTaskPill.css';

type WeeklyTaskPillProps = { task: WeeklyTask };

export function WeeklyTaskPill({ task }: WeeklyTaskPillProps) {
  const {
    isFormOpen: isEditing,
    triggerRef: descriptionRef,
    openForm: startEditing,
    closeForm: stopEditing,
  } = useFormToggle();
  const { updateItem, deleteItem } = useStorageContext();
  const isAway = isAwayFromHome(task, useIsTravelling());
  const isResting = isRestingToday(task);

  const updateTask = (task: WeeklyTask) =>
    updateItem<WeeklyTask>(WEEKLY_KEY, task);

  if (isEditing) {
    return (
      <WeeklyTaskEditor
        task={task}
        onChange={updateTask}
        onDelete={() => deleteItem<WeeklyTask>(WEEKLY_KEY, task)}
        onClose={stopEditing}
      />
    );
  }

  const completedDates = task.completed ?? [];
  const { numberDone, isDue, fillOpacity } = getWeeklyProgress(
    completedDates,
    task.frequency,
  );

  const addDone = (date: string) =>
    updateTask({ ...task, completed: [...completedDates, date] });

  const removeLastDone = () =>
    updateTask({ ...task, completed: removeMostRecentlyDone(completedDates) });

  return (
    <div
      className={`today-task-description has-end-control weekly-task-pill${isAway ? ' is-away' : ''}${isResting ? ' is-resting' : ''}`}
    >
      <DoneMenu
        category={task.category}
        className="weekly-add-done"
        mostRecentDone={getMostRecentlyDone(completedDates)}
        onAdd={addDone}
        onRemove={removeLastDone}
      />
      <button
        ref={descriptionRef}
        className="description-button"
        onClick={startEditing}
      >
        {task.description}
      </button>
      <div
        className="weekly-progress"
        style={{ '--meter-opacity': fillOpacity } as CSSProperties}
      >
        <BubbleMeter
          label={`${task.description}: ${numberDone} of ${task.frequency} done`}
          segmentCount={task.frequency}
          filledCount={numberDone}
          onAdd={() => addDone(getToday())}
          className={isDue ? undefined : 'not-due'}
        />
        {numberDone > 0 && <CompletedDates dates={completedDates} />}
      </div>
      {isAway && (
        <StaysHomeLatch
          description={task.description}
          staysHome
          onChange={(staysHome) => updateTask({ ...task, staysHome })}
        />
      )}
      {isResting && (
        <RestDayLatch
          description={task.description}
          needsRestDay
          onChange={(needsRestDay) => updateTask({ ...task, needsRestDay })}
        />
      )}
    </div>
  );
}
