import { useStorageContext } from 'shared/FirebaseContext';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { SnapshotEntry, TODAY_SNAPSHOT_KEY } from '../../types';
import { useWeeklyPriorityOrder } from '../Todo/ThisWeek/useWeeklyPriorityOrder';
import { findEntriesForToday } from './todayEntries';
import {
  isAwayFromHome,
  isTravellingToday,
} from '../Todo/DueDate/isTravellingToday';
import { useTodoLists } from './useTodoLists';

const pickTasks = <T extends { id: string }>(
  tasks: Record<string, T> | undefined,
  ids: Set<string>,
) => Object.values(tasks ?? {}).filter((task) => ids.has(task.id));

export function useTodayItems() {
  const { useValue } = useStorageContext();
  const { lists } = useTodoLists();
  const { value: snapshot } =
    useValue<Record<string, SnapshotEntry>>(TODAY_SNAPSHOT_KEY);

  const ids = new Set([
    ...Object.keys(snapshot ?? {}),
    ...findEntriesForToday(lists).map((entry) => entry.id),
  ]);
  const isTravelling = isTravellingToday(Object.values(lists.calendar ?? {}));
  const pickTasksAtHome = <T extends { id: string; staysHome?: boolean }>(
    tasks: Record<string, T> | undefined,
  ) =>
    pickTasks(tasks, ids).filter((task) => !isAwayFromHome(task, isTravelling));
  const weekly = useWeeklyPriorityOrder(pickTasksAtHome(lists.weekly));

  return {
    daily: sortByPosition(pickTasksAtHome(lists.daily)),
    weekly,
    calendar: pickTasks(lists.calendar, ids)
      .filter((task) => task.status !== 'paused')
      .toSorted((a, b) => Temporal.PlainDate.compare(a.dueDate, b.dueDate)),
  };
}
