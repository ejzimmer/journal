import { countProjectSubtasks } from './countProjectSubtasks';
import { isProjectFinished } from './isProjectFinished';
import {
  LIST_KEYS,
  ListKey,
  Project,
  PROJECTS_KEY,
  StoredLists,
} from './types';

const STARTED_LISTS: ListKey[] = ['priority', 'portable', 'done'];

type DateChange = string | null | undefined;

function findStartedOnChange(
  project: Project,
  listKey: ListKey,
  previousProject: Project | undefined,
  today: string,
): DateChange {
  if (!STARTED_LISTS.includes(listKey)) {
    return project.startedOn ? null : undefined;
  }

  if (countProjectSubtasks(project).doneCount > 0) {
    return project.startedOn ? undefined : today;
  }

  const wasEverythingUnticked =
    !!previousProject && countProjectSubtasks(previousProject).doneCount > 0;
  return wasEverythingUnticked && project.startedOn ? null : undefined;
}

function findFinishedOnChange(project: Project, today: string): DateChange {
  const isFinished = isProjectFinished(project);
  if (isFinished && !project.finishedOn) return today;
  if (!isFinished && project.finishedOn) return null;
  return undefined;
}

type ProgressDateUpdatesInput = {
  projects: Record<string, Project>;
  storedLists: StoredLists;
  previousProjects: Record<string, Project>;
  today: string;
};

export function createProgressDateUpdates({
  projects,
  storedLists,
  previousProjects,
  today,
}: ProgressDateUpdatesInput) {
  const updates: Record<string, string | null> = {};

  LIST_KEYS.forEach((listKey) => {
    Object.keys(storedLists[listKey] ?? {})
      .filter((projectId) => !!projects[projectId])
      .forEach((projectId) => {
        const project = projects[projectId];
        const projectPath = `${PROJECTS_KEY}/${projectId}`;

        const startedOn = findStartedOnChange(
          project,
          listKey,
          previousProjects[projectId],
          today,
        );
        if (startedOn !== undefined) {
          updates[`${projectPath}/startedOn`] = startedOn;
        }

        const finishedOn = findFinishedOnChange(project, today);
        if (finishedOn !== undefined) {
          updates[`${projectPath}/finishedOn`] = finishedOn;
        }
      });
  });

  return updates;
}
