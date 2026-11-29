import { IconProps } from './types';
import { BallOfYarnShape } from './BallOfYarnShape';

export function BallOfYarnIcon({
  colour = 'currentColor',
  ...props
}: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width="100%" {...props}>
      <BallOfYarnShape colour={colour} />
    </svg>
  );
}
