import { HouseIcon } from 'shared/icons/House';
import { LatchButton } from './LatchButton';

import './StaysHomeLatch.css';

type StaysHomeLatchProps = {
  description: string;
  staysHome: boolean;
  onChange: (staysHome: boolean) => void;
};

export function StaysHomeLatch({
  description,
  staysHome,
  onChange,
}: StaysHomeLatchProps) {
  return (
    <LatchButton
      label={`${description} stays home`}
      isPressed={staysHome}
      onClick={() => onChange(!staysHome)}
      className="stays-home-latch"
    >
      <HouseIcon width="16px" />
    </LatchButton>
  );
}
