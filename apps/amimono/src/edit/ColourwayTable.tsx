import './ColourwayTable.css';
import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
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
          >
            {colourway === lastColourway && (
              <td className="add-colourway-cell">
                <IconButton
                  className="round-button add-colourway-button"
                  label="Add colourway"
                  onClick={() =>
                    onChange([...colourways, createColourwayDraft()])
                  }
                >
                  <PlusIcon width="16" strokeWidth="1.5" />
                </IconButton>
              </td>
            )}
          </ColourwayFields>
        ))}
      </tbody>
    </table>
  );
}
