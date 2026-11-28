import { FormEvent, useState } from 'react';

import './AddProjectForm.css';
import { Tooltip } from 'shared/controls/Tooltip';
import { PlusIcon } from 'shared/icons/Plus';
import { CraftPicker } from '../edit/CraftPicker';
import { TypePicker } from '../edit/TypePicker';
import { createCardStyle } from './createCardStyle';
import { NON_BLANK_PATTERN } from './nonBlankPattern';
import { Craft, ProjectType } from './types';

type AddProjectFormProps = {
  onAdd: (description: string, type: ProjectType, craft?: Craft) => void;
};

export function AddProjectForm({ onAdd }: AddProjectFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<ProjectType>('socks');
  const [craft, setCraft] = useState<Craft>();

  const addProject = (event: FormEvent) => {
    event.preventDefault();
    onAdd(name.trim(), type, craft);
    setName('');
  };

  return (
    <form
      className="add-project-form"
      style={createCardStyle(type)}
      onSubmit={addProject}
    >
      <input
        aria-label="New project"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        pattern={NON_BLANK_PATTERN}
      />
      <CraftPicker craft={craft} onChange={setCraft} hideLabel />
      <TypePicker type={type} onChange={setType} hideLabel />
      <Tooltip label="Add project" position="top">
        {(triggerProps) => (
          <button
            {...triggerProps}
            type="submit"
            className="form-action primary"
            aria-label="Add project"
          >
            <PlusIcon width="16" strokeWidth="3" />
          </button>
        )}
      </Tooltip>
    </form>
  );
}
