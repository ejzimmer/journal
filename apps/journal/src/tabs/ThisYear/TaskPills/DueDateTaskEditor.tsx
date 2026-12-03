import { useEffect, useRef, useState } from 'react';
import { InlineEditor } from 'shared/controls/InlineEditor';
import { CalendarTask } from '../../../types';
import { CategoryCombobox } from '../../Todo/CategoryCombobox';
import { isEndDateValid, TRAVEL_CATEGORY } from '../../Todo/todoTypes';
import { EndDateField } from './EndDateField';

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
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [endDate, setEndDate] = useState(task.endDate ?? '');

  useEffect(() => {
    descriptionRef.current?.focus();
  }, []);

  const saveChanges = () => {
    if (description === '') {
      onDelete();
      return;
    }

    const { endDate: previousEndDate, ...taskWithoutEndDate } = task;
    const isEndDateChangeValid = isEndDateValid(
      task.category,
      dueDate || task.dueDate,
      endDate,
    );
    const updatedEndDate = isEndDateChangeValid ? endDate : previousEndDate;
    const updatedDueDate =
      isEndDateChangeValid || !previousEndDate
        ? dueDate || task.dueDate
        : task.dueDate;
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
      <input
        className="subtle due-date-input"
        type="date"
        aria-label="Due date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
      />
      <EndDateField
        value={endDate}
        min={dueDate}
        isRequired={task.category === TRAVEL_CATEGORY}
        inputClassName="subtle due-date-input"
        onChange={setEndDate}
      />
    </InlineEditor>
  );
}
