import { isAfterToday, isBeforeToday, isThisWeek } from 'shared/dates';

export function getDueDateUrgency(startDate: string, endDate = startDate) {
  if (isBeforeToday(endDate)) {
    return 'overdue';
  }
  if (!isAfterToday(startDate)) {
    return 'due-today';
  }
  if (isThisWeek(startDate)) {
    return 'this-week';
  }

  return 'later';
}
