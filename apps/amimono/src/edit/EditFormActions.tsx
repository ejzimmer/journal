import { DeleteWithConfirmation } from 'shared/controls/DeleteWithConfirmation';
import { TickIcon } from 'shared/icons/Tick';
import { XIcon } from 'shared/icons/X';
import { FormActionButton } from '../controls/FormActionButton';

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
      <FormActionButton label="Cancel changes" onClick={onCancel}>
        <XIcon width="14" />
      </FormActionButton>
      <FormActionButton type="submit" primary label="Save changes">
        <TickIcon width="18" strokeWidth="3" />
      </FormActionButton>
    </div>
  );
}
