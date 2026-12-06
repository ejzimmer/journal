import { Combobox } from 'shared/controls/combobox/Combobox';
import { findDefaultStitchPattern } from '../projects/stitchPatterns';
import { Craft } from '../projects/types';

import './StitchPatternPicker.css';

type StitchPatternOption = {
  id: string;
  label: string;
};

type StitchPatternPickerProps = {
  stitchPattern: string;
  stitchPatterns: string[];
  craft?: Craft;
  variant?: 'inline';
  onChange: (stitchPattern: string) => void;
};

function createStitchPatternOption(label: string): StitchPatternOption {
  return { id: label, label };
}

export function StitchPatternPicker({
  stitchPattern,
  stitchPatterns,
  craft,
  variant,
  onChange,
}: StitchPatternPickerProps) {
  const defaultPattern = findDefaultStitchPattern(craft);
  const options = [...new Set([defaultPattern, ...stitchPatterns])].map(
    createStitchPatternOption,
  );

  return (
    <div className={`stitch-pattern-picker${variant ? ` ${variant}` : ''}`}>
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
