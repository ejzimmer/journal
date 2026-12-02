import { updateCompletionDate } from 'shared/years';
import { ProjectDetails, ProjectStatus } from '../../types';
import { getStatus, moveProjectToEndOfList } from './utils';

const STARTED_STATUSES: ProjectStatus[] = ['in_progress', 'done'];

export function countSubtasks(project: ProjectDetails) {
  const subtasks = Object.values(project.subtasks ?? {});
  return {
    doneCount: subtasks.filter((subtask) => subtask.status === 'done').length,
    totalCount: subtasks.length,
  };
}

const isProjectFinished = (project: ProjectDetails) => {
  const { doneCount, totalCount } = countSubtasks(project);
  return totalCount > 0 && doneCount === totalCount;
};

const isProjectUnfinished = (project: ProjectDetails) => {
  const { doneCount, totalCount } = countSubtasks(project);
  return doneCount < totalCount;
};

export const canStartProject = (project: ProjectDetails) =>
  getStatus(project) === 'in_progress' &&
  !project.startedOn &&
  countSubtasks(project).doneCount === 0;

function findStartedOnChange(
  project: ProjectDetails,
  previousProject: ProjectDetails | undefined,
  today: string,
) {
  if (!STARTED_STATUSES.includes(getStatus(project))) {
    return project.startedOn ? null : undefined;
  }

  if (countSubtasks(project).doneCount > 0) {
    return project.startedOn ? undefined : today;
  }

  const wasEverythingUnticked =
    !!previousProject && countSubtasks(previousProject).doneCount > 0;
  return wasEverythingUnticked && project.startedOn ? null : undefined;
}

function setStartedOn(project: ProjectDetails, startedOn: string | null) {
  const { startedOn: _, ...unstartedProject } = project;
  return startedOn ? { ...project, startedOn } : unstartedProject;
}

export function recordStartDates(
  projects: ProjectDetails[],
  previousProjects: Record<string, ProjectDetails>,
  today: string,
) {
  let hasChanged = false;
  const updatedProjects = projects.map((project) => {
    const startedOn = findStartedOnChange(
      project,
      previousProjects[project.id],
      today,
    );
    if (startedOn === undefined) return project;

    hasChanged = true;
    return setStartedOn(project, startedOn);
  });

  return hasChanged ? updatedProjects : undefined;
}

const shouldMoveIntoDone = (project: ProjectDetails) =>
  getStatus(project) !== 'done' && isProjectFinished(project);

const shouldMoveOutOfDone = (project: ProjectDetails) =>
  getStatus(project) === 'done' && isProjectUnfinished(project);

export function moveFinishedProjects(projects: ProjectDetails[]) {
  const projectsToMove = projects.filter(
    (project) => shouldMoveIntoDone(project) || shouldMoveOutOfDone(project),
  );
  if (projectsToMove.length === 0) return undefined;

  return projectsToMove.reduce((updatedProjects, project) => {
    const isFinished = shouldMoveIntoDone(project);
    const status: ProjectStatus = isFinished ? 'done' : 'in_progress';

    return moveProjectToEndOfList(
      updatedProjects,
      updatedProjects.findIndex(({ id }) => id === project.id),
      updateCompletionDate({ ...project, status }, isFinished),
    );
  }, projects);
}
