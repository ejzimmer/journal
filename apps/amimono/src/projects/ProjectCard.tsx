import { useId, useState } from 'react';
import { useFocusReturn } from 'shared/controls/useFocusReturn';
import { Drawer } from 'shared/drawer/Drawer';

import './ProjectCard.css';
import { ProjectDrawer } from '../details/ProjectDrawer';
import { ProjectEditForm } from '../edit/ProjectEditForm';
import { ProjectNameField } from '../edit/ProjectNameField';
import { createProjectDraft, ProjectDraft } from '../edit/projectDraft';
import { countProjectSubtasks } from './countProjectSubtasks';
import { createCardStyle } from './createCardStyle';
import { ProjectCardHeader } from './ProjectCardHeader';
import { SubtaskProgress } from './SubtaskProgress';
import { ListKey, Project } from './types';

type ProjectCardProps = {
  project: Project;
  listKey: ListKey;
  onMove?: (targetList: ListKey) => void;
};

export function ProjectCard({ project, listKey, onMove }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [draft, setDraft] = useState<ProjectDraft>();
  const editFormId = useId();
  const { triggerRef: editButtonRef, closeAndFocusTrigger } = useFocusReturn();

  const updateDraft = (changes: Partial<ProjectDraft>) =>
    setDraft((currentDraft) => currentDraft && { ...currentDraft, ...changes });

  const subtaskCounts = countProjectSubtasks(project);
  const classNames = [
    'project-card',
    isExpanded && 'expanded',
    draft && 'editing',
  ].filter(Boolean);

  return (
    <li
      className={classNames.join(' ')}
      style={createCardStyle(draft?.type ?? project.type)}
    >
      {draft ? (
        <ProjectNameField
          formId={editFormId}
          type={draft.type}
          name={draft.description}
          onChange={(description) => updateDraft({ description })}
        />
      ) : (
        <>
          <ProjectCardHeader
            project={project}
            listKey={listKey}
            isExpanded={isExpanded}
            onToggleExpanded={() => setIsExpanded(!isExpanded)}
            onMove={onMove}
          />
          {subtaskCounts.totalCount > 0 && (
            <SubtaskProgress {...subtaskCounts} />
          )}
        </>
      )}
      <Drawer isOpen={isExpanded}>
        {draft ? (
          <ProjectEditForm
            id={editFormId}
            project={project}
            listKey={listKey}
            draft={draft}
            onChange={updateDraft}
            onClose={() => closeAndFocusTrigger(() => setDraft(undefined))}
          />
        ) : (
          <ProjectDrawer
            project={project}
            listKey={listKey}
            onEdit={() => setDraft(createProjectDraft(project))}
            editButtonRef={editButtonRef}
          />
        )}
      </Drawer>
    </li>
  );
}
