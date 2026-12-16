import { ChangeEvent } from 'react';
import { PlusIcon } from 'shared/icons/Plus';

import './AddPdfButton.css';

type AddPdfButtonProps = {
  onAdd: (file: File) => void;
};

export function AddPdfButton({ onAdd }: AddPdfButtonProps) {
  const addChosenFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onAdd(file);
    event.target.value = '';
  };

  return (
    <label className="add-pdf-button">
      <input
        type="file"
        accept="application/pdf"
        className="visually-hidden"
        onChange={addChosenFile}
      />
      <PlusIcon width="16" />
      Add PDF
    </label>
  );
}
