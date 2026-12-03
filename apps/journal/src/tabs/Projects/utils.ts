import { ProjectDetails, PROJECTS_KEY, ProjectStatus } from '../../types';
import { renumberPositions } from 'shared/drag-and-drop/utils';

export const getSubtasksKey = (projectId: string, subtaskId?: string) => {
  const key = PROJECTS_KEY + `/${projectId}/subtasks`;

  return subtaskId ? `${key}/${subtaskId}` : key;
};

export function reorderProjects(
  projects: ProjectDetails[],
  indexToRemove: number,
) {
  return renumberPositions(projects.toSpliced(indexToRemove, 1));
}

export const getStatus = (project: ProjectDetails) => project.status ?? 'ready';

const findFirstWithStatus = (
  projects: ProjectDetails[],
  status: ProjectStatus,
) => projects.findIndex((project) => getStatus(project) === status);

const findLastWithStatus = (
  projects: ProjectDetails[],
  status: ProjectStatus,
) => projects.findLastIndex((project) => getStatus(project) === status);

export function moveProjectToTop(
  projects: ProjectDetails[],
  indexToMove: number,
) {
  const project = projects[indexToMove];
  const remainingProjects = projects.toSpliced(indexToMove, 1);
  const destination = Math.max(
    0,
    findFirstWithStatus(remainingProjects, getStatus(project)),
  );

  return renumberPositions(
    remainingProjects.toSpliced(destination, 0, project),
  );
}

export function moveProjectToEndOfList(
  projects: ProjectDetails[],
  indexToMove: number,
  updatedProject: ProjectDetails,
) {
  const remainingProjects = projects.toSpliced(indexToMove, 1);
  const destination =
    findLastWithStatus(remainingProjects, getStatus(updatedProject)) + 1;

  return renumberPositions(
    remainingProjects.toSpliced(destination, 0, updatedProject),
  );
}
