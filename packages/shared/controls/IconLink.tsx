import { ComponentProps } from 'react';
import { mergeRefs } from '../mergeRefs';
import { Tooltip, TooltipPosition } from './Tooltip';

type IconLinkProps = Omit<
  ComponentProps<'a'>,
  'aria-label' | 'target' | 'rel'
> & {
  label: string;
  tooltipPosition?: TooltipPosition;
};

export function IconLink({
  label,
  tooltipPosition = 'top',
  ref,
  ...linkProps
}: IconLinkProps) {
  return (
    <Tooltip label={label} position={tooltipPosition}>
      {(triggerProps) => (
        <a
          {...linkProps}
          {...triggerProps}
          ref={mergeRefs(ref, triggerProps.ref)}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
        />
      )}
    </Tooltip>
  );
}
