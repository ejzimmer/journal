import { formatWeekdayDayAndMonth } from 'shared/dates';
import { getPlannedDateUrgency } from './getPlannedDateUrgency';

type PlannedDateProps = {
  date: string;
  isDone: boolean;
};

export function PlannedDate({ date, isDone }: PlannedDateProps) {
  return (
    <span
      className={`planned-date ${isDone ? '' : getPlannedDateUrgency(date)}`}
    >
      {formatWeekdayDayAndMonth(date)}
    </span>
  );
}
