import { Combobox } from 'shared/controls/combobox/Combobox';

import { searchRavelryYarns } from '../ravelry/searchRavelryYarns';
import { RavelryYarn } from '../ravelry/types';
import { useRavelrySearch } from '../ravelry/useRavelrySearch';

export const TYPED_YARN_ID = 'typed';

export type YarnName = {
  name: string;
  ravelryId?: number;
};

export type YarnOption = {
  id: string;
  label: string;
  ravelryId?: number;
};

type YarnNamePickerProps = YarnName & {
  onChange: (yarnName: YarnName) => void;
};

export function YarnNamePicker({
  name,
  ravelryId,
  onChange,
}: YarnNamePickerProps) {
  const { results: yarns, setSearchTerm } =
    useRavelrySearch(searchRavelryYarns);
  const options = yarns.map(createRavelryYarnOption);
  const value: YarnOption | undefined = name
    ? {
        id: ravelryId ? String(ravelryId) : TYPED_YARN_ID,
        label: name,
        ravelryId,
      }
    : undefined;

  return (
    <Combobox
      ariaLabel="Yarn name"
      value={value}
      options={options}
      onSearch={setSearchTerm}
      onClear={() => onChange({ name: '' })}
      filterOptions={false}
      createOption={(label): YarnOption => ({ id: TYPED_YARN_ID, label })}
      onChange={(option) =>
        onChange({ name: option.label, ravelryId: option.ravelryId })
      }
    />
  );
}

export function createRavelryYarnOption(yarn: RavelryYarn): YarnOption {
  return { id: String(yarn.id), label: yarn.name, ravelryId: yarn.id };
}
