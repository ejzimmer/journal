import { CSSProperties } from 'react';
import { formatDayAndMonth, formatDayAndMonthRange } from 'shared/dates';
import { getDueDateUrgency } from '../../Todo/DueDate/getDueDateUrgency';
import { calculateTripProgress } from '../../Todo/DueDate/calculateTripProgress';

import './DueDateChip.css';

type DueDateChipProps = {
  dueDate: string;
  endDate?: string;
  isFinished: boolean;
};

export function DueDateChip({
  dueDate,
  endDate,
  isFinished,
}: DueDateChipProps) {
  const urgencyClass = isFinished
    ? 'finished'
    : getDueDateUrgency(dueDate, endDate);
  const progress =
    endDate && !isFinished
      ? calculateTripProgress(dueDate, endDate)
      : undefined;
  const dates = endDate
    ? formatDayAndMonthRange(dueDate, endDate)
    : formatDayAndMonth(dueDate);

  return (
    <span
      className={`due-date-chip ${urgencyClass}${progress === undefined ? '' : ' in-progress'}`}
      style={
        progress === undefined
          ? undefined
          : ({ '--trip-progress': `${progress * 100}%` } as CSSProperties)
      }
    >
      {dates}
    </span>
  );
}
