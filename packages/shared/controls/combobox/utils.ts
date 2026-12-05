import { OptionType } from './types';

export const createOptionElementId = (popoverId: string, index: number) =>
  `${popoverId}-option-${index}`;

export const isSelected = <T extends OptionType>({
  value,
  option,
}: {
  value?: T | T[];
  option: T;
}): boolean => {
  if (Array.isArray(value)) {
    return !!value.find((v) => v.id === option.id);
  } else {
    return value?.id === option.id;
  }
};

export const matchesLabelStart = (option: OptionType, search: string) =>
  option.label.toLowerCase().startsWith(search);
