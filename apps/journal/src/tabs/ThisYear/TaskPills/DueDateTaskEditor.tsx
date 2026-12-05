import { useEffect, useRef, useState } from 'react';
import { InlineEditor } from 'shared/controls/InlineEditor';
import { CalendarTask } from '../../../types';
import { CategoryCombobox } from '../../Todo/CategoryCombobox';
import { isEndDateValid, TRAVEL_CATEGORY } from '../../Todo/todoTypes';
import { DateRangeField } from './DateRangeField';
import { DateRange } from './dateRangeText';

type DueDateTaskEditorProps = {
  task: CalendarTask;
  onChange: (task: CalendarTask) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function DueDateTaskEditor({
  task,
  onChange,
  onDelete,
  onClose,
}: DueDateTaskEditorProps) {
  const descriptionRef = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState(task.description);
  const [range, setRange] = useState<DateRange>({
    dueDate: task.dueDate,
    endDate: task.endDate ?? '',
  });

  useEffect(() => {
    descriptionRef.current?.focus();
  }, []);

  const saveChanges = () => {
    if (description === '') {
      onDelete();
      return;
    }

    const { endDate: previousEndDate, ...taskWithoutEndDate } = task;
    const isRangeValid =
      range.dueDate !== '' &&
      isEndDateValid(task.category, range.dueDate, range.endDate);
    const updatedDueDate = isRangeValid ? range.dueDate : task.dueDate;
    const updatedEndDate = isRangeValid ? range.endDate : previousEndDate;
    const updatedTask: CalendarTask = {
      ...taskWithoutEndDate,
      description,
      dueDate: updatedDueDate,
      ...(updatedEndDate && { endDate: updatedEndDate }),
    };
    if (
      updatedTask.description !== task.description ||
      updatedTask.dueDate !== task.dueDate ||
      updatedTask.endDate !== task.endDate
    ) {
      onChange(updatedTask);
    }
  };

  return (
    <InlineEditor
      className="today-task-description due-date-task-pill"
      onSave={saveChanges}
      onClose={onClose}
    >
      <CategoryCombobox
        value={task.category}
        onChange={(category) => {
          onChange({ ...task, category });
          onClose();
        }}
      />
      <input
        className="subtle"
        ref={descriptionRef}
        aria-label="Description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        size={description.length}
      />
      <DateRangeField
        range={range}
        isEndDateRequired={task.category === TRAVEL_CATEGORY}
        onChange={setRange}
      />
    </InlineEditor>
  );
}
