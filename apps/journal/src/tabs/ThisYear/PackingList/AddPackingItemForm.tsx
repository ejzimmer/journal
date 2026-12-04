import { useState } from 'react';
import { PlusIcon } from 'shared/icons/Plus';

type AddPackingItemFormProps = {
  onAdd: (description: string) => void;
};

export function AddPackingItemForm({ onAdd }: AddPackingItemFormProps) {
  const [description, setDescription] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedDescription = description.trim();
    if (!trimmedDescription) {
      return;
    }
    onAdd(trimmedDescription);
    setDescription('');
  };

  return (
    <form className="add-packing-item" onSubmit={handleSubmit}>
      <PlusIcon width="12px" />
      <input
        aria-label="New item"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
    </form>
  );
}
