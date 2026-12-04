import { IconButton } from 'shared/controls/IconButton';
import { RestartArrowIcon } from 'shared/icons/RestartArrow';

import './ResetMeasurementButton.css';

type ResetMeasurementButtonProps = {
  label: string;
  onReset: () => void;
  onFocus: () => void;
};

export function ResetMeasurementButton({
  label,
  onReset,
  onFocus,
}: ResetMeasurementButtonProps) {
  return (
    <IconButton
      className="round-button reset-measurement-button"
      label={`Reset ${label.toLowerCase()}`}
      onClick={onReset}
      onFocus={onFocus}
    >
      <RestartArrowIcon width="16" />
    </IconButton>
  );
}
