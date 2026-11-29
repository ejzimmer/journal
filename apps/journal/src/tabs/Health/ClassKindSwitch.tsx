import { useId } from 'react';
import { Switch } from 'shared/controls/Switch';
import { SwitchIconOption } from 'shared/controls/SwitchIconOption';
import { SquareGridIcon } from 'shared/icons/SquareGrid';
import { StackedBarsIcon } from 'shared/icons/StackedBars';

export type ClassKind = 'set' | 'weekly';

const CLASS_KINDS = {
  set: { label: 'Set number of classes', Icon: SquareGridIcon },
  weekly: { label: 'Weekly classes', Icon: StackedBarsIcon },
} satisfies Record<ClassKind, object>;

const CLASS_KIND_OPTIONS = Object.keys(CLASS_KINDS) as ClassKind[];

type ClassKindSwitchProps = {
  value: ClassKind;
  onChange: (kind: ClassKind) => void;
};

export function ClassKindSwitch({ value, onChange }: ClassKindSwitchProps) {
  const name = useId();

  return (
    <Switch
      label="Kind of class"
      orientation="vertical"
      options={CLASS_KIND_OPTIONS}
      value={value}
      onChange={onChange}
      name={name}
      Option={ClassKindOption}
      className="class-kind-switch"
    />
  );
}

function ClassKindOption({ value }: { value: ClassKind }) {
  return (
    <SwitchIconOption {...CLASS_KINDS[value]} className="class-kind-option" />
  );
}
