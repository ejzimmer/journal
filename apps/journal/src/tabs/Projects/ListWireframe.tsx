import { ListPlace, ListOption } from './projectLists';

type ListWireframeProps = {
  list: ListOption;
  isCurrent: boolean;
  onMove: (place: ListPlace) => void;
};

export function ListWireframe({ list, isCurrent, onMove }: ListWireframeProps) {
  const [firstRowCount, secondRowCount] = list.cardsPerRow;
  const createCards = (count: number) =>
    Array.from({ length: count }, (_, index) => (
      <span key={index} className="wireframe-card" />
    ));
  const createSlot = (place: ListPlace) =>
    isCurrent && (
      <button
        className="wireframe-slot"
        aria-label={`Move to ${place} of ${list.label}`}
        onClick={() => onMove(place)}
      />
    );

  const rows = (
    <>
      <div className="wireframe-row">
        {createSlot('start')}
        {createCards(firstRowCount)}
      </div>
      <div className="wireframe-row">
        {createCards(secondRowCount)}
        {createSlot('end')}
      </div>
    </>
  );

  if (isCurrent) {
    return <div className={`list-wireframe ${list.key} current`}>{rows}</div>;
  }

  return (
    <button
      className={`list-wireframe ${list.key}`}
      aria-label={`Move to ${list.label}`}
      onClick={() => onMove('end')}
    >
      {rows}
    </button>
  );
}
