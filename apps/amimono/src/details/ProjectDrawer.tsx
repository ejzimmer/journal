import { useState } from 'react';

import './ProjectDrawer.css';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { PencilIcon } from 'shared/icons/Pencil';
import { CardActionButton } from '../projects/CardActionButton';
import { canStartProject } from '../projects/canStartProject';
import { isProjectFinished } from '../projects/isProjectFinished';
import { ListKey, Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';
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
  onEdit: () => void;
};

export function ProjectDrawer({
  project,
  listKey,
  onEdit,
}: ProjectDrawerProps) {
  const [areDetailsOpen, setAreDetailsOpen] = useState(false);
  const hasDetails = hasProjectDetails(project);
  const socks = getSockProgress(project);
  const { startProject } = useProjectActions();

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
        {canStartProject(project, listKey) && (
          <CardActionButton onClick={() => startProject(project.id)}>
            Start
          </CardActionButton>
        )}
        {isRavelryCraft(project.craft) && isProjectFinished(project) && (
          <RavelryUpload project={project} craft={project.craft} />
        )}
        <button
          className="card-control edit-button"
          aria-label="Edit project"
          title="Edit project"
          onClick={onEdit}
        >
          <PencilIcon width="17" />
        </button>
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
