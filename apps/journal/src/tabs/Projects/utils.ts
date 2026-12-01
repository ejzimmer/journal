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

const getStatus = (project: ProjectDetails) => project.status ?? 'ready';

function moveProject(
  projects: ProjectDetails[],
  indexToMove: number,
  destination: number,
) {
  return renumberPositions(
    projects
      .toSpliced(indexToMove, 1)
      .toSpliced(destination, 0, projects[indexToMove]),
  );
}

const findFirstWithStatus = (
  projects: ProjectDetails[],
  status: ProjectStatus,
) => projects.findIndex((project) => getStatus(project) === status);

const findLastWithStatus = (
  projects: ProjectDetails[],
  status: ProjectStatus,
) => projects.findLastIndex((project) => getStatus(project) === status);

export const moveProjectToStart = (
  projects: ProjectDetails[],
  indexToMove: number,
) =>
  moveProject(
    projects,
    indexToMove,
    findFirstWithStatus(projects, getStatus(projects[indexToMove])),
  );

export const moveProjectToEnd = (
  projects: ProjectDetails[],
  indexToMove: number,
) =>
  moveProject(
    projects,
    indexToMove,
    findLastWithStatus(projects, getStatus(projects[indexToMove])),
  );

export const isProjectAtStart = (
  projects: ProjectDetails[],
  indexToMove: number,
) =>
  findFirstWithStatus(projects, getStatus(projects[indexToMove])) ===
  indexToMove;

export const isProjectAtEnd = (
  projects: ProjectDetails[],
  indexToMove: number,
) =>
  findLastWithStatus(projects, getStatus(projects[indexToMove])) ===
  indexToMove;
