import { Tooltip } from 'shared/controls/Tooltip';
import { Colourway } from '../projects/types';
import { ColourwayRowContent } from './ColourwayRowContent';

type ColourwayRowProps = {
  colourway: Colourway;
};

export function ColourwayRow({ colourway }: ColourwayRowProps) {
  if (!colourway.dyeLot) {
    return <ColourwayRowContent colourway={colourway} />;
  }

  return (
    <Tooltip label={`Dye lot ${colourway.dyeLot}`} position="top">
      {(triggerProps) => (
        <ColourwayRowContent
          colourway={colourway}
          tooltipTriggerProps={triggerProps}
        />
      )}
    </Tooltip>
  );
}
