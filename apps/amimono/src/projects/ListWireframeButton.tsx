import { ProjectListOption } from 'shared/projects/types';

type ListWireframeButtonProps<K extends string> = {
  list: ProjectListOption<K>;
  isFuture?: boolean;
  currentList: K;
  onMove: (listKey: K) => void;
};

export function ListWireframeButton<K extends string>({
  list,
  isFuture,
  currentList,
  onMove,
}: ListWireframeButtonProps<K>) {
  const isCurrent = list.key === currentList;
  const canMoveToTop = isCurrent && !isFuture;
  const barCount = isFuture ? 4 : 3;
  const classNames = [
    'list-wireframe',
    isFuture ? 'future' : 'queue',
    isCurrent && 'current',
  ].filter(Boolean);

  function createAriaLabel() {
    if (canMoveToTop) return `Move to top of ${list.label}`;
    if (isCurrent) return `${list.label} (current list)`;
    return `Move to ${list.label}`;
  }

  return (
    <button
      className={classNames.join(' ')}
      aria-label={createAriaLabel()}
      disabled={isCurrent && !canMoveToTop}
      onClick={() => onMove(list.key)}
    >
      {Array.from({ length: barCount }, (_, index) => (
        <span key={index} />
      ))}
    </button>
  );
}
