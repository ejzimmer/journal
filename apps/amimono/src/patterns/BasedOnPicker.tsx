import { useId } from 'react';

import './BasedOnPicker.css';

type SetBase = { type: string; id: string };

type BasedOnOption<T extends SetBase> = {
  base: T;
  name: string;
  group: string;
};

type BasedOnPickerProps<T extends SetBase> = {
  options: BasedOnOption<T>[];
  basedOn?: T;
  canChoose: boolean;
  onChoose: (base: T) => void;
};

const encodeBase = ({ type, id }: SetBase) => `${type}/${id}`;

export function BasedOnPicker<T extends SetBase>({
  options,
  basedOn,
  canChoose,
  onChoose,
}: BasedOnPickerProps<T>) {
  const selectId = useId();
  const selectedValue = basedOn && encodeBase(basedOn);
  const selectedOption = options.find(
    ({ base }) => encodeBase(base) === selectedValue,
  );
  const groups = [...new Set(options.map(({ group }) => group))];

  if (!canChoose) {
    return (
      <p className="based-on">
        Based on {selectedOption?.name ?? 'a deleted set'}
      </p>
    );
  }

  return (
    <p className="based-on">
      <label htmlFor={selectId}>Based on</label>
      <select
        id={selectId}
        value={selectedValue}
        onChange={(event) => {
          const chosen = options.find(
            ({ base }) => encodeBase(base) === event.target.value,
          );
          if (chosen) onChoose(chosen.base);
        }}
      >
        {groups.map((group) => (
          <optgroup key={group} label={group}>
            {options
              .filter((option) => option.group === group)
              .map(({ base, name }) => (
                <option key={encodeBase(base)} value={encodeBase(base)}>
                  {name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </p>
  );
}
