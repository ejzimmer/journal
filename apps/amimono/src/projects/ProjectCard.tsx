import { Drawer } from 'shared/drawer/Drawer';
import { SubtaskProgress } from 'shared/projects/SubtaskProgress';

import './ProjectCard.css';
import { ProjectDrawer } from '../details/ProjectDrawer';
import { useLinkedPdf } from '../pdfPatterns/useLinkedPdf';
import { useStoredFlag } from '../storage/useStoredFlag';
import { countProjectSubtasks } from './countProjectSubtasks';
import { createCardStyle } from './createCardStyle';
import { isProjectFinished } from './isProjectFinished';
import { ProjectCardHeader } from './ProjectCardHeader';
import { ListKey, Project } from './types';

type ProjectCardProps = {
  project: Project;
  listKey: ListKey;
  onMove?: (targetList: ListKey) => void;
};

export function ProjectCard({ project, listKey, onMove }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useStoredFlag(
    `projectCard:${project.id}:expanded`,
  );

  const pdf = useLinkedPdf(project.id);

  const isDimmed = isProjectFinished(project) && !isExpanded;

  const classNames = [
    'project-card',
    isExpanded && 'expanded',
    isDimmed && 'dimmed',
  ].filter(Boolean);

  return (
    <li className={classNames.join(' ')} style={createCardStyle(project.type)}>
      <ProjectCardHeader
        project={project}
        listKey={listKey}
        isExpanded={isExpanded}
        onToggleExpanded={() => setIsExpanded(!isExpanded)}
        onMove={onMove}
        pdfFile={pdf.file}
      />
      <SubtaskProgress {...countProjectSubtasks(project)} />
      <Drawer isOpen={isExpanded}>
        <ProjectDrawer project={project} listKey={listKey} pdf={pdf} />
      </Drawer>
    </li>
  );
}
