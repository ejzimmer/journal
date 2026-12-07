import { Combobox } from 'shared/controls/combobox/Combobox';

import { searchRavelryYarns } from '../ravelry/searchRavelryYarns';
import { useRavelrySearch } from '../ravelry/useRavelrySearch';
import {
  createRavelryYarnOption,
  TYPED_YARN_ID,
  YarnName,
  YarnOption,
} from './YarnNamePicker';

type AddYarnPickerProps = {
  onAdd: (yarnName: YarnName) => void;
};

export function AddYarnPicker({ onAdd }: AddYarnPickerProps) {
  const {
    results: yarns,
    searchTerm,
    setSearchTerm,
  } = useRavelrySearch(searchRavelryYarns);
  const typedName = searchTerm.trim();
  const options: YarnOption[] = [
    ...(typedName ? [{ id: TYPED_YARN_ID, label: typedName }] : []),
    ...yarns.map(createRavelryYarnOption),
  ];

  return (
    <Combobox
      ariaLabel="Add yarn"
      value={undefined}
      options={options}
      onSearch={setSearchTerm}
      filterOptions={false}
      onChange={(option) => {
        setSearchTerm('');
        onAdd({ name: option.label, ravelryId: option.ravelryId });
      }}
    />
  );
}
