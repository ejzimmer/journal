import { useEffect, useMemo } from 'react';
import { PlusIcon } from 'shared/icons/Plus';
import { XIcon } from 'shared/icons/X';

import './PhotoPicker.css';

type PhotoPickerProps = {
  photos: File[];
  onChange: (photos: File[]) => void;
};

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const previewUrls = useMemo(
    () => photos.map((photo) => URL.createObjectURL(photo)),
    [photos],
  );

  useEffect(
    () => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)),
    [previewUrls],
  );

  return (
    <div className="photo-picker">
      <span className="field-label">Photos</span>
      <ul className="photo-tiles">
        {previewUrls.map((url, index) => (
          <li key={url} className="photo-tile">
            <img src={url} alt={photos[index].name} />
            <button
              type="button"
              className="remove-photo"
              aria-label={`Remove ${photos[index].name}`}
              onClick={() =>
                onChange(photos.filter((_, photoIndex) => photoIndex !== index))
              }
            >
              <XIcon width="10" />
            </button>
          </li>
        ))}
        <li>
          <label className="add-photos" title="Add photos">
            <PlusIcon width="22" />
            <input
              className="visually-hidden"
              type="file"
              accept="image/png, image/jpeg"
              multiple
              aria-label="Add photos"
              onChange={(event) => {
                onChange([...photos, ...Array.from(event.target.files ?? [])]);
                event.target.value = '';
              }}
            />
          </label>
        </li>
      </ul>
    </div>
  );
}
