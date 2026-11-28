import { Tooltip, TooltipTriggerProps } from 'shared/controls/Tooltip';
import { Colourway } from '../projects/types';
import { SkeinBalls } from './SkeinBalls';

type ColourwayRowProps = {
  colourway: Colourway;
};

export function ColourwayRow({ colourway }: ColourwayRowProps) {
  const renderRow = (triggerProps?: TooltipTriggerProps) => (
    <div {...triggerProps} className="colourway-row">
      <span>{colourway.name}</span>
      <SkeinBalls skeins={colourway.skeins} colour={colourway.colour} />
    </div>
  );

  return colourway.dyeLot ? (
    <Tooltip label={`Dye lot ${colourway.dyeLot}`} position="top">
      {renderRow}
    </Tooltip>
  ) : (
    renderRow()
  );
}
