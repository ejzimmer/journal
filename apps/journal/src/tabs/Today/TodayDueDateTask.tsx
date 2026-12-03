import { formatDayAndMonth } from 'shared/dates';
import { CalendarTask } from '../../types';
import { DueDateStatusControl } from '../Todo/DueDate/DueDateStatusControl';
import { getDueDateUrgency } from '../Todo/DueDate/getDueDateUrgency';

type TodayDueDateTaskProps = { task: CalendarTask };

export function TodayDueDateTask({ task }: TodayDueDateTaskProps) {
  return (
    <>
      <div
        className={`due-date ${getDueDateUrgency(task.dueDate, task.endDate)}`}
      >
        {formatDayAndMonth(task.dueDate)}
      </div>
      <div className="description">
        <span className="category-label">{task.category}</span>
        <div className="task-screen">{task.description}</div>
      </div>
      <DueDateStatusControl task={task} />
    </>
  );
}
