import { useState } from 'react';

import './ProjectDrawer.css';
import { IconButton } from 'shared/controls/IconButton';
import { useFormToggle } from 'shared/controls/useFormToggle';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { PencilIcon } from 'shared/icons/Pencil';
import { ProjectEditForm } from '../edit/ProjectEditForm';
import { isProjectFinished } from '../projects/isProjectFinished';
import { ListKey, Project } from '../projects/types';
import { isRavelryCraft } from '../ravelry/isRavelryCraft';
import { RavelryUpload } from '../ravelry/RavelryUpload';
import { getSockProgress } from '../socks/getSockProgress';
import { SockTracker } from '../socks/SockTracker';
import { SubtaskList } from '../subtasks/SubtaskList';
import { hasProjectDetails } from './hasProjectDetails';
import { ProjectDetails } from './ProjectDetails';
import { ProjectNotes } from './ProjectNotes';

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
  const hasDetails = hasProjectDetails(project);
  const socks = getSockProgress(project);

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
      <div className="drawer-header">
        {hasDetails && (
          <button
            className="details-toggle"
            aria-expanded={areDetailsOpen}
            onClick={() => setAreDetailsOpen(!areDetailsOpen)}
          >
            <ChevronDownIcon />
            Details
          </button>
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
      {hasDetails && areDetailsOpen && <ProjectDetails project={project} />}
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
