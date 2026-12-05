import React, { ReactNode } from 'react';

export type OptionType = {
  id: string;
  label: string;
};

type BaseProps<T> = {
  options: T[];
  createOption?: (label: string) => T;
  hideSelectedOptions?: boolean;
  Option?: React.FC<{ value: T }>;
  Value?: MultiValueInputProps<T>['Value'];
  label?: string;
  inputSize?: number;
  ariaLabel?: string;
  autoFocus?: boolean;
  onDismiss?: () => void;
  onSearch?: (searchTerm: string) => void;
  // false when the caller does the searching and `options` already holds
  // the matches.
  filterOptions?: boolean;
  // Defaults to matching the start of the label.
  matchesSearch?: (option: T, search: string) => boolean;
};
type SingleValueProps<T> = BaseProps<T> & {
  isMultiValue?: false;
  value: T | undefined;
  onChange: (value: T) => void;
  // Called when the user removes the value, by emptying the input or with
  // the clear button.
  onClear?: () => void;
  hasClearButton?: boolean;
};

export type SingleValueInputProps<T> = {
  value?: T;
  searchInputValue: string;
  onChangeSearchTerm: (event: React.ChangeEvent<HTMLInputElement>) => void;
  children: ReactNode;
  onClear?: () => void;
  clearLabel: string;
} & Omit<SearchInputProps, 'value' | 'onChange'>;

type MultiValueProps<T> = BaseProps<T> & {
  isMultiValue: true;
  value: T[];
  onChange: (value: T[]) => void;
  onClear?: never;
  hasClearButton?: never;
};

export type MultiValueInputProps<T> = {
  value: T[];
  onRemoveValue: (value: T) => void;
  onRemoveAll: () => void;
  searchInputValue: SearchInputProps['value'];
  onChangeSearchTerm: (event: React.ChangeEvent<HTMLInputElement>) => void;
  Value?: React.FC<{ value: T; children?: React.ReactElement }>;
} & Omit<SearchInputProps, 'value' | 'onChange'>;

export type SearchInputProps = {
  id: string;
  value: string;
  popoverId: string;
  isPopoverOpen: boolean;
  activeOptionId?: string;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClick: (event: React.MouseEvent) => void;
  size?: number;
  ariaLabel?: string;
  autoFocus?: boolean;
};

export type ComboboxProps<T extends OptionType> =
  SingleValueProps<T> | MultiValueProps<T>;
