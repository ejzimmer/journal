import { useEffect, useId, useMemo } from 'react';

import './PhotoPicker.css';

type PhotoPickerProps = {
  photos: File[];
  onChange: (photos: File[]) => void;
};

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const inputId = useId();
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
      <label htmlFor={inputId}>Photos</label>
      <input
        id={inputId}
        type="file"
        accept="image/png, image/jpeg"
        multiple
        onChange={(event) => onChange(Array.from(event.target.files ?? []))}
      />
      {previewUrls.length > 0 && (
        <ul className="photo-previews" aria-label="Chosen photos">
          {previewUrls.map((url, index) => (
            <li key={url}>
              <img src={url} alt={photos[index].name} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
