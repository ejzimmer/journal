import {
  IconRadioGroup,
  IconRadioOption,
} from 'shared/controls/IconRadioGroup';
import { ArrowDownIcon } from 'shared/icons/ArrowDown';
import { ArrowUpIcon } from 'shared/icons/ArrowUp';
import { SockDirection } from './types';

const DIRECTIONS: IconRadioOption<SockDirection>[] = [
  { value: 'cuff_down', label: 'Cuff down', Icon: ArrowDownIcon },
  { value: 'toe_up', label: 'Toe up', Icon: ArrowUpIcon },
];

type DirectionSwitchProps = {
  value: SockDirection;
  onChange: (direction: SockDirection) => void;
};

export function DirectionSwitch({ value, onChange }: DirectionSwitchProps) {
  return (
    <IconRadioGroup
      label="Knitting direction"
      options={DIRECTIONS}
      value={value}
      onChange={onChange}
      className="sock-direction"
    />
  );
}
