import { IconButton } from 'shared/controls/IconButton';
import { RubbishBinIcon } from 'shared/icons/RubbishBin';
import { useRavelryYarnDetails } from '../ravelry/useRavelryYarnDetails';
import { ColourwayTable } from './ColourwayTable';
import { GaugeFieldList } from './GaugeFieldList';
import { RavelryYarnLink } from './RavelryYarnLink';
import { YarnName, YarnNamePicker } from './YarnNamePicker';
import { Craft } from '../projects/types';
import { removeRavelryPhoto, YarnDraft } from './projectDraft';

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
      <ColourwayTable
        colourways={yarn.colourways}
        ravelryColourways={yarn.ravelryId ? ravelryColourways : undefined}
        onChange={(colourways) => onChange({ ...yarn, colourways })}
      />
      <GaugeFieldList
        gauges={yarn.gauges}
        stitchPatterns={stitchPatterns}
        craft={craft}
        onChange={(gauges) => onChange({ ...yarn, gauges })}
      />
    </div>
  );
}
