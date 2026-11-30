import { formatWeekdayDayAndMonth } from 'shared/dates';
import { getPlannedDateUrgency } from './plannedDateUrgency';

type PlannedDateProps = {
  date: string;
  isDone: boolean;
};

export function PlannedDate({ date, isDone }: PlannedDateProps) {
  const urgency = getPlannedDateUrgency(date);
  const urgencyClass = isDone || urgency === 'later' ? '' : urgency;

  return (
    <span className={`planned-date ${urgencyClass}`}>
      {formatWeekdayDayAndMonth(date)}
    </span>
  );
}
