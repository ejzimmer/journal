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
  looksLikeText?: boolean;
  onChange: (stitchPattern: string) => void;
};

function createStitchPatternOption(label: string): StitchPatternOption {
  return { id: label, label };
}

export function StitchPatternPicker({
  stitchPattern,
  stitchPatterns,
  craft,
  looksLikeText,
  onChange,
}: StitchPatternPickerProps) {
  const defaultPattern = findDefaultStitchPattern(craft);
  const shownPattern = stitchPattern || defaultPattern;
  const options = [...new Set([defaultPattern, ...stitchPatterns])].map(
    createStitchPatternOption,
  );

  return (
    <div
      className={`stitch-pattern-picker${looksLikeText ? ' looks-like-text' : ''}`}
      data-value={shownPattern}
    >
      <Combobox
        ariaLabel="Stitch pattern"
        value={createStitchPatternOption(shownPattern)}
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
