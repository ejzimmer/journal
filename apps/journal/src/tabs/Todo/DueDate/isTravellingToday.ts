import { isAfterToday, isBeforeToday } from 'shared/dates';
import { CalendarTask } from '../../../types';
import { TRAVEL_CATEGORY } from '../todoTypes';

export const isTravellingToday = (calendarTasks: CalendarTask[]) =>
  calendarTasks.some(
    ({ category, dueDate, endDate = dueDate }) =>
      category === TRAVEL_CATEGORY &&
      !isAfterToday(dueDate) &&
      !isBeforeToday(endDate),
  );

export const isAwayFromHome = (
  task: { staysHome?: boolean },
  isTravelling: boolean,
) => isTravelling && task.staysHome === true;
