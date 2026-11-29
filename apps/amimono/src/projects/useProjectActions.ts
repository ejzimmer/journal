import { getToday } from 'shared/dates';
import { useStorageContext } from 'shared/FirebaseContext';
import { ProjectFields } from '../edit/projectDraft';
import { RavelryUploadDraft } from '../ravelry/createRavelryProjectUpload';
import {
  Craft,
  ProjectPosition,
  ListKey,
  LISTS_KEY,
  ProjectType,
  PROJECT_CATEGORY,
  PROJECTS_KEY,
  StoredLists,
} from './types';

export function useProjectActions() {
  const { useValue, setValues } = useStorageContext();
  const { value: storedLists } = useValue<StoredLists>(LISTS_KEY);

  const findPositionsIn = (listKey: ListKey) =>
    Object.values(storedLists?.[listKey] ?? {}).map(
      (position) => position.position,
    );

  const findPositionAtEndOf = (listKey: ListKey) =>
    Math.max(0, ...findPositionsIn(listKey)) + 1;

  const findPositionAtStartOf = (listKey: ListKey) =>
    Math.min(1, ...findPositionsIn(listKey)) - 1;

  const isSwappingQueues = (from: ListKey, to: ListKey) =>
    from !== 'future' && to !== 'future';

  const addProject = (
    description: string,
    type: ProjectType,
    craft?: Craft,
  ) => {
    const id = crypto.randomUUID();
    setValues({
      [`${PROJECTS_KEY}/${id}`]: {
        id,
        description,
        category: PROJECT_CATEGORY,
        type,
        ...(craft && { craft }),
      },
      [`${LISTS_KEY}/future/${id}`]: {
        id,
        position: findPositionAtEndOf('future'),
      },
    });
  };

  const findPositionInTarget = (
    position: ProjectPosition | undefined,
    from: ListKey,
    to: ListKey,
  ) => {
    const previous = position?.previous;
    if (to !== 'future' && previous?.list === to) {
      return previous.position;
    }
    return isSwappingQueues(from, to)
      ? findPositionAtStartOf(to)
      : findPositionAtEndOf(to);
  };

  const moveProjectToTopOf = (listKey: ListKey, projectId: string) => {
    setValues({
      [`${LISTS_KEY}/${listKey}/${projectId}/position`]:
        findPositionAtStartOf(listKey),
    });
  };

  const moveProject = (projectId: string, from: ListKey, to: ListKey) => {
    if (from === to) {
      moveProjectToTopOf(to, projectId);
      return;
    }

    const position = storedLists?.[from]?.[projectId];

    setValues({
      [`${LISTS_KEY}/${to}/${projectId}`]: {
        id: projectId,
        position: findPositionInTarget(position, from, to),
        ...(position && {
          previous: { list: from, position: position.position },
        }),
      },
      [`${LISTS_KEY}/${from}/${projectId}`]: null,
    });
  };

  const updateProject = (projectId: string, fields: ProjectFields) => {
    setValues(
      Object.fromEntries(
        Object.entries(fields).map(([field, value]) => [
          `${PROJECTS_KEY}/${projectId}/${field}`,
          value,
        ]),
      ),
    );
  };

  const renameProject = (projectId: string, description: string) => {
    setValues({ [`${PROJECTS_KEY}/${projectId}/description`]: description });
  };

  const startProject = (projectId: string) => {
    setValues({ [`${PROJECTS_KEY}/${projectId}/startedOn`]: getToday() });
  };

  const saveNotes = (projectId: string, notes: string) => {
    setValues({ [`${PROJECTS_KEY}/${projectId}/notes`]: notes || null });
  };

  const saveRavelryUpload = (
    projectId: string,
    { name, pattern, startedOn, finishedOn, notes }: RavelryUploadDraft,
    ravelryUrl: string,
  ) => {
    const projectPath = `${PROJECTS_KEY}/${projectId}`;
    setValues({
      [`${projectPath}/description`]: name,
      [`${projectPath}/pattern`]: pattern
        ? { name: pattern.name ?? null, url: pattern.url ?? null }
        : null,
      [`${projectPath}/startedOn`]: startedOn || null,
      [`${projectPath}/finishedOn`]: finishedOn || null,
      [`${projectPath}/notes`]: notes || null,
      [`${projectPath}/ravelryUrl`]: ravelryUrl,
    });
  };

  const deleteProject = (projectId: string, listKey: ListKey) => {
    setValues({
      [`${PROJECTS_KEY}/${projectId}`]: null,
      [`${LISTS_KEY}/${listKey}/${projectId}`]: null,
    });
  };

  return {
    addProject,
    moveProject,
    updateProject,
    renameProject,
    startProject,
    saveNotes,
    saveRavelryUpload,
    deleteProject,
  };
}
