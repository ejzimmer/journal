import { useEffect, useRef } from 'react';
import { getToday } from 'shared/dates';
import { useStorageContext } from 'shared/FirebaseContext';
import { createProgressDateUpdates } from './createProgressDateUpdates';
import { LISTS_KEY, Project, PROJECTS_KEY, StoredLists } from './types';

// Subtasks can also be ticked from the journal's Today tab, which knows
// nothing about these dates, so they're recorded from whatever state arrives
// rather than where each tick is made.
export function useRecordProgressDates() {
  const { useValue, setValues } = useStorageContext();
  const { value: projects, loading: projectsLoading } =
    useValue<Record<string, Project>>(PROJECTS_KEY);
  const { value: storedLists, loading: listsLoading } =
    useValue<StoredLists>(LISTS_KEY);
  const isLoading = projectsLoading || listsLoading;
  const previousProjects = useRef<Record<string, Project>>({});

  useEffect(() => {
    if (isLoading) return;

    const updates = createProgressDateUpdates({
      projects: projects ?? {},
      storedLists: storedLists ?? {},
      previousProjects: previousProjects.current,
      today: getToday(),
    });
    previousProjects.current = projects ?? {};

    if (Object.keys(updates).length > 0) setValues(updates);
  }, [isLoading, projects, storedLists, setValues]);
}
