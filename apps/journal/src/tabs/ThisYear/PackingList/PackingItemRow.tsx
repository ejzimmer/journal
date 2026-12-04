import { ArrowRightIcon } from 'shared/icons/ArrowRight';
import { TickIcon } from 'shared/icons/Tick';
import { PackingItem, PackingStage } from './packingTypes';
import { STAGE_LABELS } from './packingStages';

type PackingItemRowProps = {
  item: PackingItem;
  nextStage?: PackingStage;
  onPackedChange: (isPacked: boolean) => void;
  onMove: () => void;
};

export function PackingItemRow({
  item,
  nextStage,
  onPackedChange,
  onMove,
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
      <span className="packing-item-description">{item.description}</span>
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
