import { FormEvent, useState } from 'react';
import { IconButton } from 'shared/controls/IconButton';
import { TickIcon } from 'shared/icons/Tick';
import { NON_BLANK_PATTERN } from '../projects/nonBlankPattern';

type SaveNameFormProps = {
  label: string;
  nameLabel: string;
  onSave: (name: string) => void;
};

export function SaveNameForm({ label, nameLabel, onSave }: SaveNameFormProps) {
  const [name, setName] = useState('');

  const saveName = (event: FormEvent) => {
    event.preventDefault();
    onSave(name.trim());
  };

  return (
    <form className="save-name-form" aria-label={label} onSubmit={saveName}>
      <input
        aria-label={nameLabel}
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        pattern={NON_BLANK_PATTERN}
        autoFocus
      />
      <IconButton type="submit" label={label}>
        <TickIcon width="16" />
      </IconButton>
    </form>
  );
}
