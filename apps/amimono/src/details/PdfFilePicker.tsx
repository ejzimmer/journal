import { ChangeEvent, useRef } from 'react';
import { IconButton } from 'shared/controls/IconButton';
import { PdfIcon } from '../icons/PdfIcon';

type PdfFilePickerProps = {
  label: string;
  onPick: (file: File) => void;
};

export function PdfFilePicker({ label, onPick }: PdfFilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const pickChosenFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onPick(file);
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden
        data-testid="pdf-file-input"
        onChange={pickChosenFile}
      />
      <IconButton
        className="card-control pdf-pattern-control"
        label={label}
        onClick={() => inputRef.current?.click()}
      >
        <PdfIcon width="17" />
      </IconButton>
    </>
  );
}
