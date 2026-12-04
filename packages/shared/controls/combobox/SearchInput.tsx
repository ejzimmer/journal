import { SearchInputProps } from './types';

export function SearchInput({
  id,
  value,
  onChange,
  onKeyDown,
  onClick,
  popoverId,
  isPopoverOpen,
  activeOptionId,
  size,
  ariaLabel,
  autoFocus,
}: SearchInputProps) {
  return (
    <input
      id={id}
      role="combobox"
      aria-controls={popoverId}
      aria-expanded={isPopoverOpen}
      aria-activedescendant={activeOptionId}
      onKeyDown={onKeyDown}
      value={value}
      onChange={onChange}
      onClick={onClick}
      onFocus={(event) => event.target.select()}
      autoComplete="off"
      autoFocus={autoFocus}
      size={size}
      aria-label={ariaLabel}
    />
  );
}
