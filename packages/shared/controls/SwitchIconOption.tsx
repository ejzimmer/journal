import { ComponentType } from 'react';
import { IconProps } from '../icons/types';
import { Tooltip, TooltipPosition } from './Tooltip';

type SwitchIconOptionProps = {
  label: string;
  Icon: ComponentType<IconProps>;
  tooltipPosition?: TooltipPosition;
  className: string;
};

export function SwitchIconOption({
  label,
  Icon,
  tooltipPosition,
  className,
}: SwitchIconOptionProps) {
  return (
    <Tooltip label={label} position={tooltipPosition}>
      {(triggerProps) => (
        <span {...triggerProps} className={className}>
          <Icon role="img" aria-label={label} />
        </span>
      )}
    </Tooltip>
  );
}
