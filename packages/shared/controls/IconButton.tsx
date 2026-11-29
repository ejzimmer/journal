import { ComponentProps } from 'react';
import { Tooltip, TooltipPosition } from './Tooltip';

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'ref'> & {
  label: string;
  tooltip?: string;
  tooltipPosition?: TooltipPosition;
};

export function IconButton({
  label,
  tooltip = label,
  tooltipPosition = 'top',
  type = 'button',
  ...buttonProps
}: IconButtonProps) {
  return (
    <Tooltip label={tooltip} position={tooltipPosition}>
      {(triggerProps) => (
        <button
          {...buttonProps}
          {...triggerProps}
          type={type}
          aria-label={label}
        />
      )}
    </Tooltip>
  );
}
