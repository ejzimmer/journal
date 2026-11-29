import { FormEvent, useState } from 'react';
import { IconButton } from 'shared/controls/IconButton';
import { TickIcon } from 'shared/icons/Tick';
import { NON_BLANK_PATTERN } from '../projects/nonBlankPattern';

type SavePatternFormProps = {
  onSave: (name: string) => void;
};

export function SavePatternForm({ onSave }: SavePatternFormProps) {
  const [name, setName] = useState('');

  const savePattern = (event: FormEvent) => {
    event.preventDefault();
    onSave(name.trim());
    setName('');
  };

  return (
    <form
      className="save-pattern-form"
      aria-label="Save pattern"
      onSubmit={savePattern}
    >
      <input
        aria-label="Pattern name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        pattern={NON_BLANK_PATTERN}
      />
      <IconButton
        type="submit"
        className="form-action primary"
        label="Save pattern"
      >
        <TickIcon width="16" />
      </IconButton>
    </form>
  );
}
