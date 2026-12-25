import { ListPlace, ListOption } from './projectLists';

type ListWireframeProps = {
  list: ListOption;
  isCurrent: boolean;
  onMove: (place: ListPlace) => void;
};

export function ListWireframe({ list, isCurrent, onMove }: ListWireframeProps) {
  const [firstRowWidths, secondRowWidths] = list.cardWidthRows;
  const createCards = (widths: number[]) =>
    widths.map((width, index) => (
      <span
        key={index}
        className="wireframe-card"
        style={{ flexGrow: width }}
      />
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
        {createCards(firstRowWidths)}
      </div>
      <div className="wireframe-row">
        {createCards(secondRowWidths)}
        {createSlot('end')}
      </div>
    </>
  );

  if (isCurrent) {
    return (
      <div className={`project-list-wireframe ${list.key} current`}>{rows}</div>
    );
  }

  return (
    <button
      className={`project-list-wireframe ${list.key}`}
      aria-label={`Move to ${list.label}`}
      onClick={() => onMove('end')}
    >
      {rows}
    </button>
  );
}
