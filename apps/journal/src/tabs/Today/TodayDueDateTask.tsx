import { formatDayAndMonth, isToday } from 'shared/dates';
import { CalendarTask } from '../../types';
import { DueDateStatusControl } from '../Todo/DueDate/DueDateStatusControl';
import { getDueDateUrgency } from '../Todo/DueDate/getDueDateUrgency';
import { TRAVEL_CATEGORY } from '../Todo/todoTypes';
import { PackingListLatch } from '../ThisYear/PackingList/PackingListLatch';

type TodayDueDateTaskProps = { task: CalendarTask };

export function TodayDueDateTask({ task }: TodayDueDateTaskProps) {
  return (
    <>
      <div className="description">
        <span className="category-label">{task.category}</span>
        <div className="task-text">{task.description}</div>
      </div>
      {task.category === TRAVEL_CATEGORY && isToday(task.dueDate) && (
        <PackingListLatch trip={task} />
      )}
      <div
        className={`due-date ${getDueDateUrgency(task.dueDate, task.endDate)}`}
      >
        {formatDayAndMonth(task.dueDate)}
      </div>
      <DueDateStatusControl task={task} />
    </>
  );
}
