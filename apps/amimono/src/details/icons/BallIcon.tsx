import { BallOfYarnShape } from 'shared/icons/BallOfYarnShape';

type BallIconProps = {
  colour: string;
};

export function BallIcon({ colour }: BallIconProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <BallOfYarnShape colour={colour} />
    </svg>
  );
}
