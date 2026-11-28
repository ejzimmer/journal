import { Tooltip } from 'shared/controls/Tooltip';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';

import { CraftIcon } from './CraftIcon';
import { MoveProjectMenu } from './MoveProjectMenu';
import { PROJECT_TYPES } from './projectTypes';
import { ListKey, Project } from './types';

type ProjectCardHeaderProps = {
  project: Project;
  listKey: ListKey;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onMove?: (targetList: ListKey) => void;
};

export function ProjectCardHeader({
  project,
  listKey,
  isExpanded,
  onToggleExpanded,
  onMove,
}: ProjectCardHeaderProps) {
  const projectType = PROJECT_TYPES[project.type];
  const expandLabel = isExpanded ? 'Collapse project' : 'Expand project';

  return (
    <div className="project-card-header">
      <img
        className="project-type-icon"
        src={projectType.icon}
        alt={projectType.label}
      />
      <span className="project-name">{project.description}</span>
      {project.craft && <CraftIcon craft={project.craft} />}
      {onMove && <MoveProjectMenu currentList={listKey} onMove={onMove} />}
      <Tooltip label={expandLabel} position="top">
        {(triggerProps) => (
          <button
            {...triggerProps}
            className="card-control expand-toggle"
            aria-label={expandLabel}
            aria-expanded={isExpanded}
            onClick={onToggleExpanded}
          >
            <ChevronDownIcon width="18" />
          </button>
        )}
      </Tooltip>
    </div>
  );
}
