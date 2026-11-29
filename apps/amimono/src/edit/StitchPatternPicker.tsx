import { Combobox } from 'shared/controls/combobox/Combobox';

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

function createStitchPatternOption(stitchPattern: string): StitchPatternOption {
  return {
    id: stitchPattern || STOCKING_STITCH,
    label: stitchPattern || STOCKING_STITCH,
  };
}

export function StitchPatternPicker({
  stitchPattern,
  stitchPatterns,
  onChange,
}: StitchPatternPickerProps) {
  const options = ['', ...stitchPatterns].map(createStitchPatternOption);

  return (
    <div className="stitch-pattern-picker">
      <Combobox
        ariaLabel="Stitch pattern"
        value={createStitchPatternOption(stitchPattern)}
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
