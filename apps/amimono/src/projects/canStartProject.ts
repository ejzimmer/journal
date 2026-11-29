import { countProjectSubtasks } from './countProjectSubtasks';
import { ListKey, Project } from './types';

export function canStartProject(project: Project, listKey: ListKey) {
  return (
    (listKey === 'priority' || listKey === 'portable') &&
    !project.startedOn &&
    countProjectSubtasks(project).doneCount === 0
  );
}
