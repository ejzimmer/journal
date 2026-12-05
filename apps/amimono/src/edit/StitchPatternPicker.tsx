import { Combobox } from 'shared/controls/combobox/Combobox';
import { StitchPatternChoices } from '../projects/stitchPatterns';

import './StitchPatternPicker.css';

type StitchPatternOption = {
  id: string;
  label: string;
};

type StitchPatternPickerProps = {
  stitchPattern: string;
  stitchPatternChoices: StitchPatternChoices;
  onChange: (stitchPattern: string) => void;
};

function createStitchPatternOption(label: string): StitchPatternOption {
  return { id: label, label };
}

export function StitchPatternPicker({
  stitchPattern,
  stitchPatternChoices: { defaultPattern, otherPatterns },
  onChange,
}: StitchPatternPickerProps) {
  const options = [...new Set([defaultPattern, ...otherPatterns])].map(
    createStitchPatternOption,
  );

  return (
    <div className="stitch-pattern-picker">
      <Combobox
        ariaLabel="Stitch pattern"
        value={createStitchPatternOption(stitchPattern || defaultPattern)}
        options={options}
        createOption={createStitchPatternOption}
        onClear={() => onChange('')}
        onChange={({ label }) =>
          onChange(label === defaultPattern ? '' : label)
        }
      />
    </div>
  );
}
