import { IconButton } from 'shared/controls/IconButton';
import { ArrowDownIcon } from 'shared/icons/ArrowDown';
import { ArrowUpIcon } from 'shared/icons/ArrowUp';

import './RowControls.css';

type RowControlsProps = {
  row: number;
  isChartRow: boolean;
  onMoveBack: () => void;
  onMoveForward: () => void;
};

// Charts are read from the bottom up, so on a chart the next row is above.
export function RowControls({
  row,
  isChartRow,
  onMoveBack,
  onMoveForward,
}: RowControlsProps) {
  const backIcon = isChartRow ? <ArrowDownIcon /> : <ArrowUpIcon />;
  const forwardIcon = isChartRow ? <ArrowUpIcon /> : <ArrowDownIcon />;

  return (
    <div className="row-controls">
      <IconButton label="Previous row" onClick={onMoveBack}>
        {backIcon}
      </IconButton>
      <output aria-label="Current row">{row}</output>
      <IconButton label="Next row" onClick={onMoveForward}>
        {forwardIcon}
      </IconButton>
    </div>
  );
}
