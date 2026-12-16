import { EditableText } from 'shared/controls/EditableText';
import { IconButton } from 'shared/controls/IconButton';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { MoveProjectMenu } from 'shared/projects/MoveProjectMenu';
import { StartProjectButton } from 'shared/projects/StartProjectButton';

import { PdfPatternOverlay } from '../details/PdfPatternOverlay';
import { WrittenPatternOverlay } from '../details/WrittenPatternOverlay';
import { canStartProject } from './canStartProject';
import { CraftIcon } from './CraftIcon';
import { LIST_OPTIONS, PROJECT_TYPES } from './projectTypes';
import { ListKey, Project } from './types';
import { useProjectActions } from './useProjectActions';

type ProjectCardHeaderProps = {
  project: Project;
  listKey: ListKey;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onMove?: (targetList: ListKey) => void;
  pdfFile?: File | null;
};

export function ProjectCardHeader({
  project,
  listKey,
  isExpanded,
  onToggleExpanded,
  onMove,
  pdfFile,
}: ProjectCardHeaderProps) {
  const { renameProject, startProject } = useProjectActions();
  const projectType = PROJECT_TYPES[project.type];
  const { pattern } = project;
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
      {pattern?.customPatternId && (
        <WrittenPatternOverlay
          projectId={project.id}
          patternId={pattern.customPatternId}
        />
      )}
      {pdfFile && pattern?.pdfFileName && (
        <PdfPatternOverlay
          projectId={project.id}
          file={pdfFile}
          fileName={pattern.pdfFileName}
        />
      )}
      {canStartProject(project, listKey) && (
        <StartProjectButton
          className="card-control"
          onClick={() => startProject(project.id)}
        />
      )}
      {onMove && (
        <MoveProjectMenu
          queues={[LIST_OPTIONS.priority, LIST_OPTIONS.portable]}
          future={LIST_OPTIONS.future}
          currentList={listKey}
          onMove={onMove}
          triggerClassName="card-control"
        />
      )}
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
