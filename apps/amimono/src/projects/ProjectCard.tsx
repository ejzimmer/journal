import { useState } from 'react';
import { Drawer } from 'shared/drawer/Drawer';

import './ProjectCard.css';
import { ProjectDrawerContent } from '../details/ProjectDrawerContent';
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

  const subtaskCounts = countProjectSubtasks(project);
  const classNames = ['project-card', isExpanded && 'expanded'].filter(Boolean);

  return (
    <li className={classNames.join(' ')} style={createCardStyle(project.type)}>
      <ProjectCardHeader
        project={project}
        listKey={listKey}
        isExpanded={isExpanded}
        onToggleExpanded={() => setIsExpanded(!isExpanded)}
        onMove={onMove}
      />
      {subtaskCounts.totalCount > 0 && <SubtaskProgress {...subtaskCounts} />}
      <Drawer isOpen={isExpanded}>
        <ProjectDrawerContent project={project} listKey={listKey} />
      </Drawer>
    </li>
  );
}
