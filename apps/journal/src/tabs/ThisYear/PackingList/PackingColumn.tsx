import { ReactNode } from 'react';
import { getNextStage } from './packingItems';
import { PackingItem, PackingStage } from './packingTypes';
import { STAGE_ICONS, STAGE_LABELS } from './packingStages';
import { PackingItemRow } from './PackingItemRow';

type PackingColumnProps = {
  stage: PackingStage;
  items: PackingItem[];
  onPackedChange: (id: string, isPacked: boolean) => void;
  onMove: (id: string) => void;
  onRename: (id: string, description: string) => void;
  onDelete: (id: string) => void;
  children?: ReactNode;
};

function sortItemsToPackFirst(items: PackingItem[]) {
  return [...items].sort(
    (first, second) =>
      Number(first.isPacked) - Number(second.isPacked) ||
      first.position - second.position,
  );
}

export function PackingColumn({
  stage,
  items,
  onPackedChange,
  onMove,
  onRename,
  onDelete,
  children,
}: PackingColumnProps) {
  return (
    <section
      className={`packing-column stage-${stage}`}
      aria-label={STAGE_LABELS[stage]}
    >
      <span className="packing-column-icon" aria-hidden="true">
        {STAGE_ICONS[stage]}
      </span>
      <ol className="packing-items">
        {sortItemsToPackFirst(items).map((item) => (
          <PackingItemRow
            key={item.id}
            item={item}
            nextStage={getNextStage(stage)}
            onPackedChange={(isPacked) => onPackedChange(item.id, isPacked)}
            onMove={() => onMove(item.id)}
            onRename={(description) => onRename(item.id, description)}
            onDelete={() => onDelete(item.id)}
          />
        ))}
      </ol>
      {children}
    </section>
  );
}
