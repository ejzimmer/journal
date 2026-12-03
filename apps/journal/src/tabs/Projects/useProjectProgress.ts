import { useEffect, useRef } from 'react';
import { getToday } from 'shared/dates';
import { useStorageContext } from 'shared/FirebaseContext';
import { ProjectDetails, PROJECTS_KEY } from '../../types';
import { moveFinishedProjects, recordStartDates } from './projectProgress';

// Subtasks can also be ticked from the Today tab, so progress is worked out
// from whatever state arrives rather than where each tick is made.
export function useProjectProgress(
  projects: ProjectDetails[],
  isLoading: boolean,
) {
  const { updateList } = useStorageContext();
  const previousProjects = useRef<Record<string, ProjectDetails>>({});
  const hasMovedOnLoad = useRef(false);

  useEffect(() => {
    if (isLoading) return;

    const projectsWithStartDates = recordStartDates(
      projects,
      previousProjects.current,
      getToday(),
    );
    previousProjects.current = Object.fromEntries(
      projects.map((project) => [project.id, project]),
    );

    const projectsToSave = hasMovedOnLoad.current
      ? projectsWithStartDates
      : (moveFinishedProjects(projectsWithStartDates ?? projects) ??
        projectsWithStartDates);
    hasMovedOnLoad.current = true;

    if (projectsToSave) updateList(PROJECTS_KEY, projectsToSave);

    const moveFinishedProjectsNow = () => {
      const movedProjects = moveFinishedProjects(projects);
      if (movedProjects) updateList(PROJECTS_KEY, movedProjects);
    };

    document.addEventListener('visibilitychange', moveFinishedProjectsNow);
    return () =>
      document.removeEventListener('visibilitychange', moveFinishedProjectsNow);
  }, [isLoading, projects, updateList]);
}
