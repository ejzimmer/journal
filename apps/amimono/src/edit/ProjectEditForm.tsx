import { FormEvent } from 'react';
import { FormControl } from 'shared/controls/FormControl';

import './ProjectEditForm.css';
import { ListKey, Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
import { CraftPicker } from './CraftPicker';
import { EditFormActions } from './EditFormActions';
import { GaugeFields } from './GaugeFields';
import { convertDraftToFields, ProjectDraft } from './projectDraft';
import { RecipientPicker } from './RecipientPicker';
import { TypePicker } from './TypePicker';
import { YarnFieldList } from './YarnFieldList';

type ProjectEditFormProps = {
  id: string;
  project: Project;
  listKey: ListKey;
  draft: ProjectDraft;
  onChange: (changes: Partial<ProjectDraft>) => void;
  onClose: () => void;
};

export function ProjectEditForm({
  id,
  project,
  listKey,
  draft,
  onChange,
  onClose,
}: ProjectEditFormProps) {
  const { updateProject, deleteProject } = useProjectActions();

  const saveProject = (event: FormEvent) => {
    event.preventDefault();
    updateProject(project.id, convertDraftToFields(draft));
    onClose();
  };

  return (
    <form
      id={id}
      className="project-edit-form"
      aria-label="Edit project"
      onSubmit={saveProject}
    >
      <div className="craft-and-type">
        <CraftPicker
          craft={draft.craft}
          onChange={(craft) => onChange({ craft })}
        />
        <TypePicker type={draft.type} onChange={(type) => onChange({ type })} />
      </div>
      {draft.type === 'socks' && (
        <RecipientPicker
          recipientId={draft.recipientId}
          onChange={(recipientId) => onChange({ recipientId })}
        />
      )}
      <FormControl
        label="Pattern"
        value={draft.pattern}
        onChange={(pattern) => onChange({ pattern })}
      />
      <YarnFieldList
        yarns={draft.yarns}
        onChange={(yarns) => onChange({ yarns })}
      />
      <GaugeFields
        gauge={draft.gauge}
        onChange={(gauge) => onChange({ gauge })}
      />
      <EditFormActions
        onCancel={onClose}
        onDelete={() => deleteProject(project.id, listKey)}
      />
    </form>
  );
}
