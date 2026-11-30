import { Combobox } from 'shared/controls/combobox/Combobox';

import './StitchPatternPicker.css';

const STOCKING_STITCH = 'stocking stitch';

type StitchPatternOption = {
  id: string;
  label: string;
};

type StitchPatternPickerProps = {
  stitchPattern: string;
  stitchPatterns: string[];
  onChange: (stitchPattern: string) => void;
};

function createStitchPatternOption(label: string): StitchPatternOption {
  return { id: label, label };
}

export function StitchPatternPicker({
  stitchPattern,
  stitchPatterns,
  onChange,
}: StitchPatternPickerProps) {
  const options = [STOCKING_STITCH, ...stitchPatterns].map(
    createStitchPatternOption,
  );

  return (
    <div className="stitch-pattern-picker">
      <Combobox
        ariaLabel="Stitch pattern"
        value={createStitchPatternOption(stitchPattern || STOCKING_STITCH)}
        options={options}
        createOption={createStitchPatternOption}
        onClear={() => onChange('')}
        onChange={({ label }) =>
          onChange(label === STOCKING_STITCH ? '' : label)
        }
      />
    </div>
  );
}
