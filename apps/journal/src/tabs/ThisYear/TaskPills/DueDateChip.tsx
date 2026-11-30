import { formatDayAndMonth } from 'shared/dates';
import { getDueDateUrgency } from '../../Todo/DueDate/getDueDateUrgency';

import './DueDateChip.css';

type DueDateChipProps = { dueDate: string; isFinished: boolean };

export function DueDateChip({ dueDate, isFinished }: DueDateChipProps) {
  const urgencyClass = isFinished ? 'finished' : getDueDateUrgency(dueDate);

  return (
    <span className={`due-date-chip ${urgencyClass}`}>
      {formatDayAndMonth(dueDate)}
    </span>
  );
}
