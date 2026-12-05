import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { OptionType, ComboboxProps } from './types';
import { usePopoverState } from './usePopoverState';
import { usePopoverPlacement } from './usePopoverPlacement';
import { SingleValueInput } from './SingleValueInput';
import { MultiValueInput } from './MultiValueInput';

import './Combobox.css';
import { createOptionElementId, isSelected, matchesLabelStart } from './utils';
import { Popover } from './Popover';
import { useClickOutside } from './useClickOutside';
import { useKeyboardNavigation } from './useKeyboardNavigation';

export function Combobox<T extends OptionType>({
  isMultiValue,
  value,
  options,
  onChange,
  onClear,
  hasClearButton,
  createOption,
  hideSelectedOptions,
  Option,
  Value,
  label,
  inputSize,
  ariaLabel,
  autoFocus,
  onDismiss,
  onSearch,
  filterOptions = true,
  matchesSearch = matchesLabelStart,
}: ComboboxProps<T>) {
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const { popoverState, hidePopover, showPopover, togglePopover } =
    usePopoverState(popoverRef);
  const { placement, maxHeight, top, bottom, left, minWidth } =
    usePopoverPlacement(popoverState, containerRef, popoverRef, hidePopover);

  useEffect(() => {
    if (autoFocus) showPopover();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [searchTerm, setSearchTerm] = useState<string>();
  const updateSearchTerm = (term: string) => {
    setSearchTerm(term);
    onSearch?.(term);
  };
  const search = searchTerm?.trimStart().toLowerCase();
  const displayedOptions = (
    search && filterOptions
      ? options.filter((option) => matchesSearch(option, search))
      : options
  ).filter((option) => !hideSelectedOptions || !isSelected({ value, option }));

  const firstMatchingOption = search
    ? displayedOptions.find((option) => !isSelected({ value, option }))
    : undefined;

  const { highlightedOption, onArrowKeyDown } = useKeyboardNavigation({
    value: isMultiValue ? firstMatchingOption : value,
    options: displayedOptions,
    onChange: (selectedOption: T) => {
      if (popoverState !== 'open') {
        if (isMultiValue) {
          showPopover();
        } else {
          updateValue(selectedOption);
        }
      }
    },
  });

  const reset = useCallback(
    (alwayClosePopover?: boolean) => {
      if (!isMultiValue || alwayClosePopover) hidePopover();
      setSearchTerm(undefined);
    },
    [hidePopover, isMultiValue],
  );
  const dismiss = () => {
    reset(true);
    onDismiss?.();
  };

  useClickOutside({
    elementRef: containerRef,
    onClickOutside: dismiss,
  });

  const updateValue = (option: T) => {
    if (isMultiValue) {
      const index = value.findIndex((v) => option.id === v.id);
      if (index > -1) {
        onChange(value.toSpliced(index, 1));
      } else {
        onChange([...value, option]);
      }
    } else {
      onChange(option);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
        event.stopPropagation();
        event.preventDefault();
        if (highlightedOption) {
          updateValue(highlightedOption);
        } else if (isMultiValue && searchTerm) {
          addOption(searchTerm);
        }
        reset();
        break;
      case 'ArrowDown':
        onArrowKeyDown('down');
        break;
      case 'ArrowUp':
        onArrowKeyDown('up');
        break;
      case 'Tab': {
        reset();
        break;
      }
      case 'Escape':
        event.stopPropagation();
        dismiss();
        break;
      default:
        showPopover();
    }
  };

  const addOption = (label: string) => {
    const existingOption = options.find((o) => o.label === label);
    if (
      existingOption &&
      isMultiValue &&
      isSelected({ value, option: existingOption })
    ) {
      return;
    }
    const option = existingOption ?? createOption?.(label);
    if (option) updateValue(option);
  };

  const highlightedIndex = highlightedOption
    ? displayedOptions.indexOf(highlightedOption)
    : -1;
  const activeOptionId =
    popoverState === 'open' && highlightedIndex !== -1
      ? createOptionElementId(popoverId, highlightedIndex)
      : undefined;

  return (
    <div className="combobox-field">
      {label && (
        <label className="label" htmlFor={inputId}>
          {label}
        </label>
      )}

      <div ref={containerRef} className="combobox">
        {isMultiValue ? (
          <MultiValueInput
            value={value}
            onRemoveValue={(v) => updateValue(v)}
            onRemoveAll={() => onChange([])}
            searchInputValue={searchTerm ?? ''}
            onChangeSearchTerm={(event) => {
              const value = event.target.value ?? '';
              updateSearchTerm(value);
            }}
            id={inputId}
            popoverId={popoverId}
            isPopoverOpen={popoverState === 'open'}
            activeOptionId={activeOptionId}
            onKeyDown={handleKeyDown}
            onClick={togglePopover}
            Value={Value}
            size={inputSize}
            ariaLabel={ariaLabel}
            autoFocus={autoFocus}
          />
        ) : (
          <SingleValueInput
            value={value}
            searchInputValue={searchTerm ?? value?.label ?? ''}
            onChangeSearchTerm={(
              event: React.ChangeEvent<HTMLInputElement>,
            ) => {
              const value = event.target.value ?? '';
              updateSearchTerm(value);

              if (value.trim()) {
                addOption(value);
              } else {
                onClear?.();
              }
            }}
            id={inputId}
            popoverId={popoverId}
            isPopoverOpen={popoverState === 'open'}
            activeOptionId={activeOptionId}
            onKeyDown={handleKeyDown}
            onClick={togglePopover}
            size={inputSize}
            ariaLabel={ariaLabel}
            autoFocus={autoFocus}
            onClear={hasClearButton ? onClear : undefined}
            clearLabel={label ? `Clear ${label.toLowerCase()}` : 'Clear'}
          >
            {Value && value ? <Value value={value} /> : null}
          </SingleValueInput>
        )}
        <Popover
          popoverRef={popoverRef}
          popoverId={popoverId}
          placement={placement}
          maxHeight={maxHeight}
          top={top}
          bottom={bottom}
          left={left}
          minWidth={minWidth}
          options={displayedOptions}
          selected={value}
          onClick={(option) => {
            updateValue(option);
            reset();
          }}
          highlightedOption={highlightedOption}
          Option={Option}
        />
      </div>
    </div>
  );
}
