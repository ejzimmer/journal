import {
  IconRadioGroup,
  IconRadioOption,
} from 'shared/controls/IconRadioGroup';
import { SquareGridIcon } from 'shared/icons/SquareGrid';
import { StackedBarsIcon } from 'shared/icons/StackedBars';

export type ClassKind = 'set' | 'weekly';

const CLASS_KINDS: IconRadioOption<ClassKind>[] = [
  { value: 'set', label: 'Set number of classes', Icon: SquareGridIcon },
  { value: 'weekly', label: 'Weekly classes', Icon: StackedBarsIcon },
];

type ClassKindSwitchProps = {
  value: ClassKind;
  onChange: (kind: ClassKind) => void;
};

export function ClassKindSwitch({ value, onChange }: ClassKindSwitchProps) {
  return (
    <IconRadioGroup
      label="Kind of class"
      options={CLASS_KINDS}
      value={value}
      onChange={onChange}
      className="class-kind-switch"
    />
  );
}
