import { DeleteWithConfirmation } from 'shared/controls/DeleteWithConfirmation';
import { IconButton } from 'shared/controls/IconButton';
import { TickIcon } from 'shared/icons/Tick';
import { XIcon } from 'shared/icons/X';

type EditFormActionsProps = {
  onCancel: () => void;
  onDelete: () => void;
};

export function EditFormActions({ onCancel, onDelete }: EditFormActionsProps) {
  return (
    <div className="edit-actions">
      <DeleteWithConfirmation
        className="card-control"
        label="Delete project"
        confirmLabel="Confirm delete project"
        onDelete={onDelete}
      />
      <IconButton
        className="form-action"
        label="Cancel changes"
        onClick={onCancel}
      >
        <XIcon width="14" />
      </IconButton>
      <IconButton
        type="submit"
        className="form-action primary"
        label="Save changes"
      >
        <TickIcon width="18" strokeWidth="3" />
      </IconButton>
    </div>
  );
}
