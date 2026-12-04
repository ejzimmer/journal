import { useState } from 'react';
import { NEW_SET_ID } from './useSavedSetSelection';
import { SaveNameForm } from './SaveNameForm';

import './SavedSetToolbar.css';

type SavedSetToolbarProps = {
  label: string;
  newSetLabel: string;
  noun: string;
  savedSets: { id: string; name: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
  canUpdate: boolean;
  onUpdate: () => void;
  canSaveAsNew: boolean;
  onSaveAsNew: (name: string) => void;
};

export function SavedSetToolbar({
  label,
  newSetLabel,
  noun,
  savedSets,
  selectedId,
  onSelect,
  canUpdate,
  onUpdate,
  canSaveAsNew,
  onSaveAsNew,
}: SavedSetToolbarProps) {
  const [isNaming, setIsNaming] = useState(false);
  const isNew = selectedId === NEW_SET_ID;
  const saveLabel = isNew ? `Save ${noun}` : `Save as new ${noun}`;

  const selectSet = (id: string) => {
    setIsNaming(false);
    onSelect(id);
  };

  return (
    <div className="saved-set-toolbar">
      <select
        aria-label={label}
        value={selectedId}
        onChange={(event) => selectSet(event.target.value)}
      >
        {savedSets.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
        <option value={NEW_SET_ID}>{newSetLabel}</option>
      </select>
      {!isNaming && canUpdate && (
        <button type="button" className="toolbar-button" onClick={onUpdate}>
          Update
        </button>
      )}
      {!isNaming && canSaveAsNew && (
        <button
          type="button"
          className="toolbar-button"
          onClick={() => setIsNaming(true)}
        >
          {saveLabel}
        </button>
      )}
      {isNaming && (
        <SaveNameForm
          label={saveLabel}
          nameLabel="Name"
          onSave={(name) => {
            setIsNaming(false);
            onSaveAsNew(name);
          }}
        />
      )}
    </div>
  );
}
