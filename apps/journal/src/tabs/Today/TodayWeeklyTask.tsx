import { useStorageContext } from 'shared/FirebaseContext';
import { getToday } from 'shared/dates';
import { WEEKLY_KEY, WeeklyTask } from '../../types';
import { DoneMenu } from '../Todo/ThisWeek/DoneMenu';
import {
  getMostRecentlyDone,
  removeMostRecentlyDone,
} from '../Todo/ThisWeek/utils';
import { ProgressIndicator } from '../Todo/ThisWeek/ProgressIndicator';

type TodayWeeklyTaskProps = { task: WeeklyTask };

export function TodayWeeklyTask({ task }: TodayWeeklyTaskProps) {
  const { updateItem } = useStorageContext();
  const completedDates = task.completed ?? [];

  const updateCompletedDates = (completed: string[]) =>
    updateItem<WeeklyTask>(WEEKLY_KEY, { ...task, completed });
  const addDone = (date: string) =>
    updateCompletedDates([...completedDates, date]);
  const removeLastDone = () =>
    updateCompletedDates(removeMostRecentlyDone(completedDates));

  return (
    <>
      <div className="weekly-add-done">
        <DoneMenu
          category={task.category}
          className="category-button"
          mostRecentDone={getMostRecentlyDone(completedDates)}
          onAdd={addDone}
          onRemove={removeLastDone}
        />
      </div>
      <div className="task-text">{task.description}</div>
      <ProgressIndicator
        completed={task.completed}
        frequency={task.frequency}
        description={task.description}
        onAdd={() => addDone(getToday())}
      />
    </>
  );
}
