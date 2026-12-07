import { getDaysSince } from 'shared/dates';
import { useStorageContext } from 'shared/FirebaseContext';
import { useDailyJob } from 'shared/dailyJobs/DailyJobsContext';
import { WEEKLY_KEY, WEEKLY_RESET_KEY, WeeklyTask } from '../../types';

export const DAYS_A_DONE_COUNTS = 7;

export function refreshTasks(
  tasks: WeeklyTask[],
  updateTask: (task: WeeklyTask) => void,
) {
  tasks.forEach((task) => {
    if (!task.completed) return;

    const updatedCompleted = task.completed.filter(
      (date) => getDaysSince(date) < DAYS_A_DONE_COUNTS,
    );
    if (updatedCompleted.length !== task.completed.length) {
      updateTask({ ...task, completed: updatedCompleted });
    }
  });
}

export function useWeeklyReset() {
  const { useValue, updateItem } = useStorageContext();
  const { value: tasksById, synced } =
    useValue<Record<string, WeeklyTask>>(WEEKLY_KEY);

  useDailyJob({
    lastRunKey: WEEKLY_RESET_KEY,
    isReady: synced && tasksById !== undefined,
    run: () =>
      refreshTasks(Object.values(tasksById ?? {}), (task) =>
        updateItem<WeeklyTask>(WEEKLY_KEY, task),
      ),
  });
}
