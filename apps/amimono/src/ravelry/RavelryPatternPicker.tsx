import { Combobox } from 'shared/controls/combobox/Combobox';

import { RavelryUploadDraft } from './createRavelryProjectUpload';
import { searchRavelryPatterns } from './searchRavelryPatterns';
import { useRavelrySearch } from './useRavelrySearch';

const RAVELRY_PATTERN_URL = 'https://www.ravelry.com/patterns/library/';
const TYPED_PATTERN_ID = 'typed';

type PatternOption = {
  id: string;
  label: string;
  pattern: NonNullable<RavelryUploadDraft['pattern']>;
};

type RavelryPatternPickerProps = {
  pattern: RavelryUploadDraft['pattern'];
  onChange: (pattern: RavelryUploadDraft['pattern']) => void;
};

export function RavelryPatternPicker({
  pattern,
  onChange,
}: RavelryPatternPickerProps) {
  const { results: patterns, setSearchTerm } = useRavelrySearch(
    searchRavelryPatterns,
  );
  const options: PatternOption[] = patterns.map(({ id, name, permalink }) => ({
    id: String(id),
    label: name,
    pattern: { name, url: `${RAVELRY_PATTERN_URL}${permalink}`, ravelryId: id },
  }));
  const value: PatternOption | undefined = pattern?.name
    ? {
        id: pattern.ravelryId ? String(pattern.ravelryId) : TYPED_PATTERN_ID,
        label: pattern.name,
        pattern,
      }
    : undefined;

  return (
    <Combobox
      label="Pattern"
      value={value}
      options={options}
      onSearch={setSearchTerm}
      onClear={() => onChange(undefined)}
      filterOptions={false}
      createOption={(name): PatternOption => ({
        id: TYPED_PATTERN_ID,
        label: name,
        pattern: { name },
      })}
      onChange={(option) => onChange(option.pattern)}
    />
  );
}
