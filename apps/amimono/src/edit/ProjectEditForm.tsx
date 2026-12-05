import { FormEvent, useState } from 'react';

import './ProjectEditForm.css';
import { canLinkCustomPattern } from '../projects/canLinkCustomPattern';
import { ListKey, Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
import { CraftPicker } from './CraftPicker';
import { EditFormActions } from './EditFormActions';
import {
  convertDraftToFields,
  createProjectDraft,
  ProjectDraft,
} from './projectDraft';
import { PatternPicker } from './PatternPicker';
import { RecipientPicker } from './RecipientPicker';
import { TypePicker } from './TypePicker';
import { YarnFieldList } from './YarnFieldList';
import { findDefaultStitchPattern } from '../projects/stitchPatterns';

type ProjectEditFormProps = {
  project: Project;
  listKey: ListKey;
  onClose: () => void;
};

export function ProjectEditForm({
  project,
  listKey,
  onClose,
}: ProjectEditFormProps) {
  const { updateProject, deleteProject } = useProjectActions();
  const [draft, setDraft] = useState(() => createProjectDraft(project));

  const updateDraft = (changes: Partial<ProjectDraft>) =>
    setDraft((currentDraft) => ({ ...currentDraft, ...changes }));

  const saveProject = (event: FormEvent) => {
    event.preventDefault();
    updateProject(project.id, convertDraftToFields(draft));
    onClose();
  };

  return (
    <form
      className="project-edit-form"
      aria-label="Edit project"
      onSubmit={saveProject}
    >
      <div className="craft-and-type">
        <CraftPicker
          craft={draft.craft}
          onChange={(craft) => updateDraft({ craft })}
        />
        <TypePicker
          type={draft.type}
          onChange={(type) => updateDraft({ type })}
        />
      </div>
      {draft.type === 'socks' && (
        <RecipientPicker
          recipientId={draft.recipientId}
          onChange={(recipientId) => updateDraft({ recipientId })}
        />
      )}
      <PatternPicker
        pattern={draft.pattern}
        canLinkCustomPattern={canLinkCustomPattern(draft.type, draft.craft)}
        onChange={(pattern) => updateDraft({ pattern })}
      />
      <YarnFieldList
        yarns={draft.yarns}
        defaultStitchPattern={findDefaultStitchPattern(draft.craft)}
        onChange={(yarns) => updateDraft({ yarns })}
      />
      <EditFormActions
        onCancel={onClose}
        onDelete={() => deleteProject(project.id, listKey)}
      />
    </form>
  );
}
