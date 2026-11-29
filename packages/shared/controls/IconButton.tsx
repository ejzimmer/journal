import { ComponentProps } from 'react';
import { mergeRefs } from '../mergeRefs';
import { Tooltip, TooltipPosition } from './Tooltip';

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label'> & {
  label: string;
  tooltip?: string;
  tooltipPosition?: TooltipPosition;
};

export function IconButton({
  label,
  tooltip = label,
  tooltipPosition = 'top',
  type = 'button',
  ref,
  ...buttonProps
}: IconButtonProps) {
  return (
    <Tooltip label={tooltip} position={tooltipPosition}>
      {(triggerProps) => (
        <button
          {...buttonProps}
          {...triggerProps}
          ref={mergeRefs(ref, triggerProps.ref)}
          type={type}
          aria-label={label}
        />
      )}
    </Tooltip>
  );
}
