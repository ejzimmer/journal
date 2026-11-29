import { EditableText } from 'shared/controls/EditableText';
import { IconButton } from 'shared/controls/IconButton';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';

import { CraftIcon } from './CraftIcon';
import { MoveProjectMenu } from './MoveProjectMenu';
import { PROJECT_TYPES } from './projectTypes';
import { ListKey, Project } from './types';
import { useProjectActions } from './useProjectActions';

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
  const { renameProject } = useProjectActions();
  const projectType = PROJECT_TYPES[project.type];
  const expandLabel = isExpanded ? 'Collapse project' : 'Expand project';

  const saveName = (name: string) => {
    const trimmedName = name.trim();
    if (trimmedName) {
      renameProject(project.id, trimmedName);
    }
  };

  return (
    <div className="project-card-header">
      <img
        className="project-type-icon"
        src={projectType.icon}
        alt={projectType.label}
      />
      <EditableText
        className="project-name"
        label="Project name"
        value={project.description}
        onChange={saveName}
      />
      {project.craft && <CraftIcon craft={project.craft} />}
      {onMove && <MoveProjectMenu currentList={listKey} onMove={onMove} />}
      <IconButton
        className="card-control expand-toggle"
        label={expandLabel}
        aria-expanded={isExpanded}
        onClick={onToggleExpanded}
      >
        <ChevronDownIcon width="18" />
      </IconButton>
    </div>
  );
}
