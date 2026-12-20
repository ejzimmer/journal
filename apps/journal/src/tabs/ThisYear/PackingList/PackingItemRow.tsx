import { EditableText } from 'shared/controls/EditableText';
import { ArrowRightIcon } from 'shared/icons/ArrowRight';
import { TickIcon } from 'shared/icons/Tick';
import { PackingItem, PackingStage } from './packingTypes';
import { STAGE_LABELS } from './packingStages';

type PackingItemRowProps = {
  item: PackingItem;
  nextStage?: PackingStage;
  onPackedChange: (isPacked: boolean) => void;
  onMove: () => void;
  onRename: (description: string) => void;
  onDelete: () => void;
};

export function PackingItemRow({
  item,
  nextStage,
  onPackedChange,
  onMove,
  onRename,
  onDelete,
}: PackingItemRowProps) {
  return (
    <li className={`packing-item${item.isPacked ? ' is-packed' : ''}`}>
      <label className="packing-checkbox">
        <input
          type="checkbox"
          aria-label={`${item.description} packed`}
          checked={item.isPacked}
          onChange={(event) => onPackedChange(event.target.checked)}
        />
        <TickIcon width="12px" strokeWidth="3" />
      </label>
      <EditableText
        label={item.description}
        value={item.description}
        onChange={onRename}
        onDelete={onDelete}
        className="packing-item-description"
        style={{ fontSize: 'inherit' }}
      />
      {nextStage && !item.isPacked && (
        <button
          type="button"
          className="packing-move-button"
          aria-label={`Move ${item.description} to ${STAGE_LABELS[nextStage].toLowerCase()}`}
          onClick={onMove}
        >
          <ArrowRightIcon width="12px" />
        </button>
      )}
    </li>
  );
}
