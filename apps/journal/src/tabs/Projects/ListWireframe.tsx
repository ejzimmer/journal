import { ListPlace, ListOption } from './projectLists';

type ListWireframeProps = {
  list: ListOption;
  isCurrent: boolean;
  onMove: (place: ListPlace) => void;
};

const ITEM_COUNT = 3;

export function ListWireframe({ list, isCurrent, onMove }: ListWireframeProps) {
  const items = Array.from({ length: ITEM_COUNT }, (_, index) => (
    <span key={index} className="wireframe-item" />
  ));

  if (!isCurrent) {
    return (
      <button
        className={`list-wireframe ${list.key}`}
        aria-label={`Move to ${list.label}`}
        onClick={() => onMove('end')}
      >
        {items}
      </button>
    );
  }

  return (
    <div className={`list-wireframe ${list.key} current`}>
      <button
        className="wireframe-slot"
        aria-label={`Move to start of ${list.label}`}
        onClick={() => onMove('start')}
      />
      {items}
      <button
        className="wireframe-slot"
        aria-label={`Move to end of ${list.label}`}
        onClick={() => onMove('end')}
      />
    </div>
  );
}
