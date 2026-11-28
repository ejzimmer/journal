import { FormEvent, useState } from 'react';

import { Tooltip } from 'shared/controls/Tooltip';
import { PlusIcon } from 'shared/icons/Plus';

type AddSubtaskFormProps = {
  onAdd: (description: string) => void;
};

export function AddSubtaskForm({ onAdd }: AddSubtaskFormProps) {
  const [description, setDescription] = useState('');

  const addSubtask = (event: FormEvent) => {
    event.preventDefault();
    const trimmedDescription = description.trim();
    if (!trimmedDescription) return;
    onAdd(trimmedDescription);
    setDescription('');
  };

  return (
    <form className="add-subtask-form" onSubmit={addSubtask}>
      <input
        aria-label="New subtask"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <Tooltip label="Add subtask" position="top">
        {(triggerProps) => (
          <button
            {...triggerProps}
            type="submit"
            className="round-button"
            aria-label="Add subtask"
          >
            <PlusIcon width="14" />
          </button>
        )}
      </Tooltip>
    </form>
  );
}
