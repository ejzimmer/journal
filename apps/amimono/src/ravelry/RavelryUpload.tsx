import { useState } from 'react';
import { FormModal } from 'shared/controls/FormModal';
import { ArrowUpIcon } from 'shared/icons/ArrowUp';
import { TickIcon } from 'shared/icons/Tick';
import { XIcon } from 'shared/icons/X';

import { CardActionButton } from '../projects/CardActionButton';
import { CardActionLink } from '../projects/CardActionLink';
import { Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
import {
  createRavelryProjectUpload,
  createRavelryUploadDraft,
  RavelryUploadDraft,
} from './createRavelryProjectUpload';
import { RavelryUploadFields } from './RavelryUploadFields';
import { RavelryCraft } from './types';
import { uploadProjectToRavelry } from './uploadProjectToRavelry';

type RavelryUploadProps = {
  project: Project;
  craft: RavelryCraft;
};

export function RavelryUpload({ project, craft }: RavelryUploadProps) {
  const [draftChanges, setDraftChanges] = useState<Partial<RavelryUploadDraft>>(
    {},
  );
  const [photos, setPhotos] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const { saveRavelryUpload } = useProjectActions();

  const draft = { ...createRavelryUploadDraft(project), ...draftChanges };

  const updateDraft = (changes: Partial<RavelryUploadDraft>) =>
    setDraftChanges((currentChanges) => ({ ...currentChanges, ...changes }));

  const resetForm = () => {
    setDraftChanges({});
    setPhotos([]);
    setErrorMessage(undefined);
  };

  const uploadProject = async () => {
    if (project.ravelryUrl) return true;
    if (isUploading) return false;

    setIsUploading(true);
    setErrorMessage(undefined);
    try {
      const { project: ravelryProject, failedPhotoCount } =
        await uploadProjectToRavelry(
          createRavelryProjectUpload(project, craft, draft),
          photos,
        );
      saveRavelryUpload(project.id, draft, ravelryProject.url);
      if (failedPhotoCount > 0) {
        setErrorMessage(
          `The project is on Ravelry, but ${failedPhotoCount} of the photos didn't upload. Add them on Ravelry.`,
        );
      }
      return failedPhotoCount === 0;
    } catch {
      setErrorMessage("Ravelry didn't take the project. Try again later.");
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <FormModal
      trigger={(props) =>
        project.ravelryUrl ? (
          <CardActionLink href={project.ravelryUrl}>On Ravelry</CardActionLink>
        ) : (
          <CardActionButton {...props}>
            <ArrowUpIcon width="12" strokeWidth="2.5" aria-hidden="true" />
            <span className="visually-hidden">Upload to </span>Ravelry
          </CardActionButton>
        )
      }
      onSubmit={uploadProject}
      onClose={resetForm}
      submitButtonClassName="form-action-button"
      cancelButtonClassName="form-action-button"
      submitButtonContent={
        <TickIcon width="18px" strokeWidth="3" role="img" aria-label="Upload" />
      }
      cancelButtonContent={<XIcon width="14px" role="img" aria-label="Close" />}
    >
      <RavelryUploadFields
        project={project}
        draft={draft}
        onChange={updateDraft}
        photos={photos}
        onChangePhotos={setPhotos}
      />
      {isUploading && <p role="status">Uploading…</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </FormModal>
  );
}
