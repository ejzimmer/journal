import { Combobox } from 'shared/controls/combobox/Combobox';
import { useSavedPatterns } from '../patterns/useSavedPatterns';
import { PatternDraft } from './projectDraft';

import './PatternPicker.css';

const TYPED_PATTERN_ID = 'typed';

type PatternOption = {
  id: string;
  label: string;
  customPatternId?: string;
};

type PatternPickerProps = {
  pattern: PatternDraft;
  canLinkCustomPattern: boolean;
  onChange: (pattern: PatternDraft) => void;
};

export function PatternPicker({
  pattern,
  canLinkCustomPattern,
  onChange,
}: PatternPickerProps) {
  const savedPatterns = useSavedPatterns();
  const options: PatternOption[] = canLinkCustomPattern
    ? savedPatterns.map(({ id, name }) => ({
        id,
        label: name,
        customPatternId: id,
      }))
    : [];
  const linkedOption = options.find(
    (option) => option.customPatternId === pattern.customPatternId,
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
            customPatternId: option.customPatternId,
          })
        }
        onClear={() => onChange({ text: '' })}
      />
    </div>
  );
}
