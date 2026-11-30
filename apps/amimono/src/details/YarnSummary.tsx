import './YarnSummary.css';
import { Yarn } from '../projects/types';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { ColourwayRow } from './ColourwayRow';
import { GaugeSummary } from './GaugeSummary';

type YarnSummaryProps = {
  yarn: Yarn;
};

export function YarnSummary({ yarn }: YarnSummaryProps) {
  return (
    <div className="yarn-summary">
      <span className="yarn-name">{yarn.name}</span>
      {sortByPosition(Object.values(yarn.colourways ?? {})).map((colourway) => (
        <ColourwayRow key={colourway.id} colourway={colourway} />
      ))}
      {sortByPosition(Object.values(yarn.gauges ?? {})).map((gauge) => (
        <GaugeSummary key={gauge.id} gauge={gauge} />
      ))}
    </div>
  );
}
