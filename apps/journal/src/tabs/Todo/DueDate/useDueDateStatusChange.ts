import { useStorageContext } from 'shared/FirebaseContext';
import { getToday } from 'shared/dates';
import { CalendarTask, CALENDAR_KEY } from '../../../types';

const addWeek = (date: string) =>
  Temporal.PlainDate.from(date).add({ weeks: 1 }).toString();

const createNextOccurrence = ({
  id,
  dueDate,
  endDate,
  ...task
}: CalendarTask): Omit<CalendarTask, 'id'> => ({
  ...task,
  dueDate: addWeek(dueDate),
  ...(endDate && { endDate: addWeek(endDate) }),
  status: 'ready',
});

export function useDueDateStatusChange(task: CalendarTask) {
  const { addItem, updateItem } = useStorageContext();

  return (status: CalendarTask['status']) => {
    const statusUpdateDate = getToday();

    if (status === 'finished' && task.repeats) {
      addItem<CalendarTask>(CALENDAR_KEY, {
        ...createNextOccurrence(task),
        statusUpdateDate,
      });
      updateItem(CALENDAR_KEY, {
        ...task,
        status,
        statusUpdateDate,
        repeats: false,
      });
    } else {
      updateItem(CALENDAR_KEY, { ...task, status, statusUpdateDate });
    }
  };
}
