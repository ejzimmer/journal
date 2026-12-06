import { useId } from 'react';
import { Switch } from 'shared/controls/Switch';
import { SwitchIconOption } from 'shared/controls/SwitchIconOption';
import { ArrowDownIcon } from 'shared/icons/ArrowDown';
import { ArrowUpIcon } from 'shared/icons/ArrowUp';
import { SockDirection } from './types';

const DIRECTIONS = {
  cuff_down: { label: 'Cuff down', Icon: ArrowDownIcon },
  toe_up: { label: 'Toe up', Icon: ArrowUpIcon },
} satisfies Record<SockDirection, object>;

const DIRECTION_OPTIONS = Object.keys(DIRECTIONS) as SockDirection[];

type DirectionSwitchProps = {
  value: SockDirection;
  onChange: (direction: SockDirection) => void;
};

export function DirectionSwitch({ value, onChange }: DirectionSwitchProps) {
  const name = useId();

  return (
    <Switch
      label="Knitting direction"
      options={DIRECTION_OPTIONS}
      value={value}
      onChange={onChange}
      name={name}
      Option={DirectionOption}
      className="sock-direction"
      variant="pill"
    />
  );
}

function DirectionOption({ value }: { value: SockDirection }) {
  return (
    <SwitchIconOption
      {...DIRECTIONS[value]}
      tooltipPosition="top"
      className="direction-option"
    />
  );
}
