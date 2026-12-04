import { Combobox } from 'shared/controls/combobox/Combobox';
import { sortByName } from '../jumpers/sortByName';
import { useSavedJumperSets } from '../jumpers/useSavedJumperSets';
import { PatternDraft } from './projectDraft';

import './PatternPicker.css';

const TYPED_PATTERN_ID = 'typed';

type PatternOption = {
  id: string;
  label: string;
  jumperPatternId?: string;
};

type PatternPickerProps = {
  pattern: PatternDraft;
  canLinkJumperPattern: boolean;
  onChange: (pattern: PatternDraft) => void;
};

export function PatternPicker({
  pattern,
  canLinkJumperPattern,
  onChange,
}: PatternPickerProps) {
  const { sets } = useSavedJumperSets();
  const options: PatternOption[] = canLinkJumperPattern
    ? sortByName(Object.values(sets.patterns)).map(({ id, name }) => ({
        id,
        label: name,
        jumperPatternId: id,
      }))
    : [];
  const linkedOption = options.find(
    (option) => option.jumperPatternId === pattern.jumperPatternId,
  );
  const value: PatternOption | undefined =
    linkedOption ??
    (pattern.text ? { id: TYPED_PATTERN_ID, label: pattern.text } : undefined);

  return (
    <div className="edit-field pattern-picker">
      <Combobox
        label="Pattern"
        value={value}
        options={options}
        createOption={(label): PatternOption => ({
          id: TYPED_PATTERN_ID,
          label,
        })}
        onChange={(option) =>
          onChange({
            text: option.label,
            jumperPatternId: option.jumperPatternId,
          })
        }
        onClear={() => onChange({ text: '' })}
      />
    </div>
  );
}
