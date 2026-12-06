import { IconButton } from 'shared/controls/IconButton';
import { PlusIcon } from 'shared/icons/Plus';
import { RubbishBinIcon } from 'shared/icons/RubbishBin';
import { useRavelryYarnDetails } from '../ravelry/useRavelryYarnDetails';
import { ColourwayFields } from './ColourwayFields';
import { GaugeFieldList } from './GaugeFieldList';
import { RavelryYarnLink } from './RavelryYarnLink';
import { YarnName, YarnNamePicker } from './YarnNamePicker';
import { Craft } from '../projects/types';
import {
  ColourwayDraft,
  createColourwayDraft,
  removeRavelryPhoto,
  YarnDraft,
} from './projectDraft';

type YarnFieldsProps = {
  yarn: YarnDraft;
  stitchPatterns: string[];
  craft?: Craft;
  onChange: (yarn: YarnDraft) => void;
  onRemove: () => void;
};

export function YarnFields({
  yarn,
  stitchPatterns,
  craft,
  onChange,
  onRemove,
}: YarnFieldsProps) {
  const { permalink, colourways: ravelryColourways } = useRavelryYarnDetails(
    yarn.ravelryId,
  );
  const updateColourway = (updatedColourway: ColourwayDraft) =>
    onChange({
      ...yarn,
      colourways: yarn.colourways.map((colourway) =>
        colourway.id === updatedColourway.id ? updatedColourway : colourway,
      ),
    });

  const changeYarnName = ({ name, ravelryId }: YarnName) => {
    const isSameRavelryYarn = ravelryId === yarn.ravelryId;
    onChange({
      ...yarn,
      name,
      ravelryId,
      colourways: isSameRavelryYarn
        ? yarn.colourways
        : yarn.colourways.map(removeRavelryPhoto),
    });
  };

  return (
    <div className="yarn-fields">
      <div className="yarn-name-row">
        <YarnNamePicker
          name={yarn.name}
          ravelryId={yarn.ravelryId}
          onChange={changeYarnName}
        />
        {permalink && <RavelryYarnLink permalink={permalink} />}
        <IconButton
          className="cancel-button"
          label="Remove yarn"
          onClick={onRemove}
        >
          <RubbishBinIcon width="16" />
        </IconButton>
      </div>
      <table className="colourway-table">
        <thead>
          <tr>
            <th>Colourway</th>
            <th>Skeins</th>
            <th>Dye lot</th>
          </tr>
        </thead>
        <tbody>
          {yarn.colourways.map((colourway) => (
            <ColourwayFields
              key={colourway.id}
              colourway={colourway}
              ravelryColourways={yarn.ravelryId ? ravelryColourways : undefined}
              onChange={updateColourway}
            />
          ))}
        </tbody>
      </table>
      <IconButton
        className="round-button add-button"
        label="Add colourway"
        onClick={() =>
          onChange({
            ...yarn,
            colourways: [...yarn.colourways, createColourwayDraft()],
          })
        }
      >
        <PlusIcon width="18" />
      </IconButton>
      <GaugeFieldList
        gauges={yarn.gauges}
        stitchPatterns={stitchPatterns}
        craft={craft}
        onChange={(gauges) => onChange({ ...yarn, gauges })}
      />
    </div>
  );
}
