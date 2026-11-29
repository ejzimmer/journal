import { TooltipTriggerProps } from 'shared/controls/Tooltip';
import { Colourway } from '../projects/types';
import { SkeinBalls } from './SkeinBalls';

type ColourwayRowContentProps = {
  colourway: Colourway;
  tooltipTriggerProps?: TooltipTriggerProps;
};

export function ColourwayRowContent({
  colourway,
  tooltipTriggerProps,
}: ColourwayRowContentProps) {
  return (
    <div {...tooltipTriggerProps} className="colourway-row">
      <span>{colourway.name}</span>
      <SkeinBalls skeins={colourway.skeins} colour={colourway.colour} />
    </div>
  );
}
