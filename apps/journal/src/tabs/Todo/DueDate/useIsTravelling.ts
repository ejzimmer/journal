import { useStorageContext } from 'shared/FirebaseContext';
import { CALENDAR_KEY, CalendarTask } from '../../../types';
import { isTravellingToday } from './isTravellingToday';

export function useIsTravelling() {
  const { useValue } = useStorageContext();
  const { value: calendarTasks } =
    useValue<Record<string, CalendarTask>>(CALENDAR_KEY);

  return isTravellingToday(Object.values(calendarTasks ?? {}));
}
