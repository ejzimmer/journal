import { MoonIcon } from 'shared/icons/Moon';
import { LatchButton } from './LatchButton';

import './RestDayLatch.css';

type RestDayLatchProps = {
  description: string;
  needsRestDay: boolean;
  onChange: (needsRestDay: boolean) => void;
};

export function RestDayLatch({
  description,
  needsRestDay,
  onChange,
}: RestDayLatchProps) {
  return (
    <LatchButton
      label={`${description} needs a rest day`}
      isPressed={needsRestDay}
      onClick={() => onChange(!needsRestDay)}
      className="rest-day-latch"
    >
      <MoonIcon width="16px" />
    </LatchButton>
  );
}
