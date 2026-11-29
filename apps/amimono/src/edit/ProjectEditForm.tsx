import { FormEvent, useState } from 'react';
import { FormControl } from 'shared/controls/FormControl';

import './ProjectEditForm.css';
import { ListKey, Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
import { CraftPicker } from './CraftPicker';
import { EditFormActions } from './EditFormActions';
import { GaugeFields } from './GaugeFields';
import {
  convertDraftToFields,
  createProjectDraft,
  ProjectDraft,
} from './projectDraft';
import { RecipientPicker } from './RecipientPicker';
import { TypePicker } from './TypePicker';
import { YarnFieldList } from './YarnFieldList';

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
      <FormControl
        label="Pattern"
        value={draft.pattern}
        onChange={(pattern) => updateDraft({ pattern })}
      />
      <YarnFieldList
        yarns={draft.yarns}
        onChange={(yarns) => updateDraft({ yarns })}
      />
      <GaugeFields
        gauge={draft.gauge}
        onChange={(gauge) => updateDraft({ gauge })}
      />
      <EditFormActions
        onCancel={onClose}
        onDelete={() => deleteProject(project.id, listKey)}
      />
    </form>
  );
}
