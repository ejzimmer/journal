import { useState } from 'react';

import './ProjectDrawer.css';
import { IconButton } from 'shared/controls/IconButton';
import { useFormToggle } from 'shared/controls/useFormToggle';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { PencilIcon } from 'shared/icons/Pencil';
import { ProjectEditForm } from '../edit/ProjectEditForm';
import { canStartProject } from '../projects/canStartProject';
import { isProjectFinished } from '../projects/isProjectFinished';
import { StartProjectButton } from 'shared/projects/StartProjectButton';
import { ListKey, Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
import { isRavelryCraft } from '../ravelry/isRavelryCraft';
import { RavelryUpload } from '../ravelry/RavelryUpload';
import { getSockProgress } from '../socks/getSockProgress';
import { SockTracker } from '../socks/SockTracker';
import { SubtaskList } from '../subtasks/SubtaskList';
import { PatternSummary } from './PatternSummary';
import { ProjectDetails } from './ProjectDetails';
import { ProjectNotes } from './ProjectNotes';
import { ProjectSummary } from './ProjectSummary';

type ProjectDrawerProps = {
  project: Project;
  listKey: ListKey;
};

export function ProjectDrawer({ project, listKey }: ProjectDrawerProps) {
  const [areDetailsOpen, setAreDetailsOpen] = useState(false);
  const {
    isFormOpen: isEditing,
    triggerRef: editButtonRef,
    openForm: startEditing,
    closeForm: stopEditing,
  } = useFormToggle();
  const { pattern } = project;
  const hasYarns = Object.keys(project.yarns ?? {}).length > 0;
  const socks = getSockProgress(project);
  const { startProject } = useProjectActions();

  if (isEditing) {
    return (
      <ProjectEditForm
        project={project}
        listKey={listKey}
        onClose={stopEditing}
      />
    );
  }

  return (
    <div className="project-drawer">
      <div className="project-overview">
        <div className="drawer-header">
          <div className="pattern-heading">
            {(pattern?.name || pattern?.url) && (
              <PatternSummary pattern={pattern} />
            )}
            {hasYarns && (
              <IconButton
                className="card-control details-toggle"
                label="Details"
                aria-expanded={areDetailsOpen}
                onClick={() => setAreDetailsOpen(!areDetailsOpen)}
              >
                <ChevronDownIcon />
              </IconButton>
            )}
          </div>
          {canStartProject(project, listKey) && (
            <StartProjectButton onClick={() => startProject(project.id)} />
          )}
          {isRavelryCraft(project.craft) && isProjectFinished(project) && (
            <RavelryUpload project={project} craft={project.craft} />
          )}
          <IconButton
            className="card-control edit-button"
            label="Edit project"
            ref={editButtonRef}
            onClick={startEditing}
          >
            <PencilIcon width="17" />
          </IconButton>
        </div>
        {hasYarns &&
          (areDetailsOpen ? (
            <ProjectDetails project={project} />
          ) : (
            <ProjectSummary project={project} />
          ))}
      </div>
      {socks && <SockTracker project={project} socks={socks} />}
      <SubtaskList
        projectId={project.id}
        subtasks={Object.values(project.subtasks ?? {})}
      />
      {/* Remounting when the saved notes change shows edits made elsewhere. */}
      <ProjectNotes key={project.notes} project={project} />
    </div>
  );
}
