import { useId } from 'react';

import { BallOfYarnShape } from 'shared/icons/BallOfYarnShape';

type HalfBallIconProps = {
  colour: string;
};

export function HalfBallIcon({ colour }: HalfBallIconProps) {
  const halfId = `${useId()}-half`;

  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <defs>
        <clipPath id={halfId}>
          <rect x="0" y="0" width="10" height="20" />
        </clipPath>
      </defs>
      <g opacity=".25">
        <BallOfYarnShape colour={colour} />
      </g>
      <g clipPath={`url(#${halfId})`}>
        <BallOfYarnShape colour={colour} />
      </g>
    </svg>
  );
}
