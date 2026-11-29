import { useId } from 'react';
import { FormControl } from 'shared/controls/FormControl';

import './RavelryUploadFields.css';

import { NON_BLANK_PATTERN } from '../projects/nonBlankPattern';
import { Project } from '../projects/types';
import { RavelryUploadDraft } from './createRavelryProjectUpload';
import { PhotoPicker } from './PhotoPicker';
import { RavelryPatternPicker } from './RavelryPatternPicker';

type RavelryUploadFieldsProps = {
  project: Project;
  draft: RavelryUploadDraft;
  onChange: (changes: Partial<RavelryUploadDraft>) => void;
  photos: File[];
  onChangePhotos: (photos: File[]) => void;
};

export function RavelryUploadFields({
  project,
  draft,
  onChange,
  photos,
  onChangePhotos,
}: RavelryUploadFieldsProps) {
  const notesId = useId();

  return (
    <div className="ravelry-upload-fields">
      <FormControl
        label="Name"
        value={draft.name}
        onChange={(name) => onChange({ name })}
        required
        pattern={NON_BLANK_PATTERN}
      />
      {project.pattern ? (
        <div className="ravelry-upload-pattern">
          <span className="field-label">Pattern</span>
          {project.pattern.name ?? project.pattern.url}
        </div>
      ) : (
        <RavelryPatternPicker
          pattern={draft.pattern}
          onChange={(pattern) => onChange({ pattern })}
        />
      )}
      <div className="ravelry-upload-dates">
        <FormControl
          label="Started"
          type="date"
          value={draft.startedOn}
          onChange={(startedOn) => onChange({ startedOn })}
        />
        <FormControl
          label="Finished"
          type="date"
          value={draft.finishedOn}
          onChange={(finishedOn) => onChange({ finishedOn })}
        />
      </div>
      <div className="ravelry-upload-notes">
        <label htmlFor={notesId}>Notes</label>
        <textarea
          id={notesId}
          value={draft.notes}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
      </div>
      <PhotoPicker photos={photos} onChange={onChangePhotos} />
    </div>
  );
}
