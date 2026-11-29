import { AnchoredPopoverProps } from 'shared/controls/useAnchoredPopover';

import './StatusPicker.css';

export type StatusPickerOption<S extends string> = {
  status: S;
  glyph: string;
};

type StatusPickerProps<S extends string> = {
  popoverProps: AnchoredPopoverProps;
  options: StatusPickerOption<S>[];
  onSelect: (status: S) => void;
  onClose: () => void;
};

export function StatusPicker<S extends string>({
  popoverProps,
  options,
  onSelect,
  onClose,
}: StatusPickerProps<S>) {
  return (
    <div {...popoverProps} className="status-picker">
      {options.map(({ status, glyph }) => (
        <button
          key={status}
          aria-label={status}
          onClick={() => {
            onClose();
            onSelect(status);
          }}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}
