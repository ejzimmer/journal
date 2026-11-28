import { useState } from 'react';

import './ProjectCard.css';
import { ProjectDrawer } from '../details/ProjectDrawer';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { Drawer } from 'shared/drawer/Drawer';
import { ProjectEditForm } from '../edit/ProjectEditForm';
import { CardActionButton } from './CardActionButton';
import { countProjectSubtasks } from './countProjectSubtasks';
import { CraftIcon } from './CraftIcon';
import { createCardStyle } from './createCardStyle';
import { MoveProjectMenu } from './MoveProjectMenu';
import { PROJECT_TYPES } from './projectTypes';
import { SubtaskProgress } from './SubtaskProgress';
import { RavelryUpload } from '../ravelry/RavelryUpload';
import { isRavelryCraft } from '../ravelry/isRavelryCraft';
import { isProjectFinished } from './isProjectFinished';
import { ListKey, Project } from './types';
import { useProjectActions } from './useProjectActions';

type ProjectCardProps = {
  project: Project;
  listKey: ListKey;
  onMove?: (targetList: ListKey) => void;
};

export function ProjectCard({ project, listKey, onMove }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { startProject } = useProjectActions();

  if (isEditing) {
    return (
      <ProjectEditForm
        project={project}
        listKey={listKey}
        onClose={() => setIsEditing(false)}
      />
    );
  }

  const projectType = PROJECT_TYPES[project.type];
  const subtaskCounts = countProjectSubtasks(project);
  const classNames = ['project-card', isExpanded && 'expanded'].filter(Boolean);
  const expandLabel = isExpanded ? 'Collapse project' : 'Expand project';
  const canStart =
    (listKey === 'priority' || listKey === 'portable') &&
    !project.startedOn &&
    subtaskCounts.doneCount === 0;

  return (
    <li className={classNames.join(' ')} style={createCardStyle(project.type)}>
      <div className="project-card-header">
        <img
          className="project-type-icon"
          src={projectType.icon}
          alt={projectType.label}
        />
        <span className="project-name">{project.description}</span>
        {canStart && (
          <CardActionButton onClick={() => startProject(project.id)}>
            Start
          </CardActionButton>
        )}
        {isRavelryCraft(project.craft) && isProjectFinished(project) && (
          <RavelryUpload project={project} craft={project.craft} />
        )}
        {project.craft && <CraftIcon craft={project.craft} />}
        {onMove && <MoveProjectMenu currentList={listKey} onMove={onMove} />}
        <button
          className="card-control expand-toggle"
          aria-label={expandLabel}
          title={expandLabel}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ChevronDownIcon width="18" />
        </button>
      </div>
      {subtaskCounts.totalCount > 0 && <SubtaskProgress {...subtaskCounts} />}
      <Drawer isOpen={isExpanded}>
        <ProjectDrawer project={project} onEdit={() => setIsEditing(true)} />
      </Drawer>
    </li>
  );
}
