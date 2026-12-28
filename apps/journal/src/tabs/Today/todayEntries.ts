import { isAfterToday } from 'shared/dates';
import {
  CALENDAR_KEY,
  CalendarTask,
  DAILY_KEY,
  DailyTask,
  SnapshotEntry,
  WEEKLY_KEY,
  WeeklyTask,
} from '../../types';
import { isRestingToday, isWeeklyTaskDue } from '../Todo/ThisWeek/utils';
import {
  isAwayFromHome,
  isTravellingToday,
} from '../Todo/DueDate/isTravellingToday';

export type TodoLists = {
  daily?: Record<string, DailyTask>;
  weekly?: Record<string, WeeklyTask>;
  calendar?: Record<string, CalendarTask>;
};

// Due-date tasks added before the add form set a status have none until one is set.
export const isCalendarTaskForToday = (task: CalendarTask) =>
  task.status === 'ready' ||
  (task.status === undefined && !isAfterToday(task.dueDate));

const createEntries = (listId: string, tasks: { id: string }[]) =>
  tasks.map(({ id }) => ({ id, listId }));

export function findEntriesForToday({
  daily = {},
  weekly = {},
  calendar = {},
}: TodoLists): SnapshotEntry[] {
  const isTravelling = isTravellingToday(Object.values(calendar));
  const isAtHome = (task: DailyTask | WeeklyTask) =>
    !isAwayFromHome(task, isTravelling);

  return [
    ...createEntries(
      DAILY_KEY,
      Object.values(daily).filter(
        (task) => task.type === '毎日' && isAtHome(task),
      ),
    ),
    ...createEntries(
      WEEKLY_KEY,
      Object.values(weekly).filter(
        (task) =>
          isWeeklyTaskDue(task) && !isRestingToday(task) && isAtHome(task),
      ),
    ),
    ...createEntries(
      CALENDAR_KEY,
      Object.values(calendar).filter(isCalendarTaskForToday),
    ),
  ];
}

export const indexEntriesById = (entries: SnapshotEntry[]) =>
  Object.fromEntries(entries.map((entry) => [entry.id, entry]));
