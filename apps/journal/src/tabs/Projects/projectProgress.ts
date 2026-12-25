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

export const isProjectFinished = (project: ProjectDetails) => {
  const { doneCount, totalCount } = countSubtasks(project);
  return totalCount > 0 && doneCount === totalCount;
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

function updateFinishedState(project: ProjectDetails): ProjectDetails {
  const isFinished = isProjectFinished(project);
  const { allSubtasksDone: _, ...projectWithoutFlag } = project;
  const updatedProject: ProjectDetails = isFinished
    ? { ...project, allSubtasksDone: true }
    : projectWithoutFlag;

  if (isFinished && getStatus(project) !== 'done') {
    return updateCompletionDate({ ...updatedProject, status: 'done' }, true);
  }
  if (!isFinished && getStatus(project) === 'done') {
    return updateCompletionDate(
      { ...updatedProject, status: 'in_progress' },
      false,
    );
  }
  return updatedProject;
}

// A project only moves when its subtasks change, so a project ticked or
// unticked by hand stays where it was put.
export function moveFinishedProjects(projects: ProjectDetails[]) {
  const changedProjects = projects.filter(
    (project) => isProjectFinished(project) !== !!project.allSubtasksDone,
  );
  if (changedProjects.length === 0) return undefined;

  return changedProjects.reduce((updatedProjects, project) => {
    const index = updatedProjects.findIndex(({ id }) => id === project.id);
    const updatedProject = updateFinishedState(project);

    return getStatus(updatedProject) === getStatus(project)
      ? updatedProjects.with(index, updatedProject)
      : moveProjectToEndOfList(updatedProjects, index, updatedProject);
  }, projects);
}
