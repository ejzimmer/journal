import './ColourwayTable.css';
import { RavelryColourway } from '../ravelry/types';
import { ColourwayFields } from './ColourwayFields';
import { ColourwayDraft, createColourwayDraft } from './projectDraft';

type ColourwayTableProps = {
  colourways: ColourwayDraft[];
  ravelryColourways?: RavelryColourway[];
  onChange: (colourways: ColourwayDraft[]) => void;
};

export function ColourwayTable({
  colourways,
  ravelryColourways,
  onChange,
}: ColourwayTableProps) {
  const updateColourway = (updatedColourway: ColourwayDraft) =>
    onChange(
      colourways.map((colourway) =>
        colourway.id === updatedColourway.id ? updatedColourway : colourway,
      ),
    );

  const lastColourway = colourways.at(-1);

  return (
    <table className="colourway-table">
      <colgroup>
        <col />
        <col className="skeins-column" />
        <col className="dye-lot-column" />
        <col className="add-colourway-column" />
      </colgroup>
      <thead>
        <tr>
          <th>Colourway</th>
          <th>Skeins</th>
          <th>Dye lot</th>
        </tr>
      </thead>
      <tbody>
        {colourways.map((colourway) => (
          <ColourwayFields
            key={colourway.id}
            colourway={colourway}
            ravelryColourways={ravelryColourways}
            onChange={updateColourway}
            onAdd={
              colourway === lastColourway
                ? () => onChange([...colourways, createColourwayDraft()])
                : undefined
            }
          />
        ))}
      </tbody>
    </table>
  );
}
