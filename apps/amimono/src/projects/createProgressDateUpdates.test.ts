import { createProgressDateUpdates } from './createProgressDateUpdates';
import { ListKey, Project, StoredLists } from './types';

const TODAY = '2026-11-29';

function createProject(
  subtaskStatuses: ('done' | 'ready')[],
  fields: Partial<Project> = {},
): Project {
  return {
    id: 'jumper',
    description: 'Jumper',
    category: '🧶',
    type: 'jumper',
    subtasks: Object.fromEntries(
      subtaskStatuses.map((status, index) => [
        `subtask-${index}`,
        {
          id: `subtask-${index}`,
          description: `Subtask ${index}`,
          status,
          position: index,
        },
      ]),
    ),
    ...fields,
  };
}

function placeIn(listKey: ListKey): StoredLists {
  return { [listKey]: { jumper: { id: 'jumper', position: 1 } } };
}

function findUpdates(
  project: Project,
  listKey: ListKey,
  previousProject?: Project,
) {
  return createProgressDateUpdates({
    projects: { jumper: project },
    storedLists: placeIn(listKey),
    previousProjects: previousProject ? { jumper: previousProject } : {},
    today: TODAY,
  });
}

describe('createProgressDateUpdates', () => {
  describe('start dates', () => {
    describe.each<ListKey>(['priority', 'portable', 'done'])(
      'for a project in %s',
      (listKey) => {
        describe('with a ticked subtask and no start date', () => {
          it('records today as the start date', () => {
            expect(
              findUpdates(createProject(['done', 'ready']), listKey),
            ).toEqual({ 'projects/jumper/startedOn': TODAY });
          });
        });

        describe('with a ticked subtask and a start date', () => {
          it('keeps the start date', () => {
            const project = createProject(['done', 'ready'], {
              startedOn: '2026-10-01',
            });

            expect(findUpdates(project, listKey)).toEqual({});
          });
        });
      },
    );

    describe('for a project started with no subtasks ticked', () => {
      it('keeps the start date', () => {
        const project = createProject(['ready'], { startedOn: '2026-10-01' });

        expect(findUpdates(project, 'priority', project)).toEqual({});
      });
    });

    describe('when every subtask has just been unticked', () => {
      it('removes the start date', () => {
        const previousProject = createProject(['done', 'ready'], {
          startedOn: '2026-10-01',
        });
        const project = createProject(['ready', 'ready'], {
          startedOn: '2026-10-01',
        });

        expect(findUpdates(project, 'priority', previousProject)).toEqual({
          'projects/jumper/startedOn': null,
        });
      });
    });

    describe('for a project in future', () => {
      it('removes the start date', () => {
        const project = createProject(['done', 'ready'], {
          startedOn: '2026-10-01',
        });

        expect(findUpdates(project, 'future')).toEqual({
          'projects/jumper/startedOn': null,
        });
      });
    });
  });

  describe('finish dates', () => {
    describe('when every subtask is ticked', () => {
      describe('and there is no finish date', () => {
        it('records today as the finish date', () => {
          const project = createProject(['done', 'done'], {
            startedOn: '2026-10-01',
          });

          expect(findUpdates(project, 'portable')).toEqual({
            'projects/jumper/finishedOn': TODAY,
          });
        });
      });

      describe('and there is a finish date', () => {
        it('keeps the finish date', () => {
          const project = createProject(['done', 'done'], {
            startedOn: '2026-10-01',
            finishedOn: '2026-11-01',
          });

          expect(findUpdates(project, 'done')).toEqual({});
        });
      });
    });

    describe('when a finished project has a subtask unticked', () => {
      it('removes the finish date', () => {
        const project = createProject(['done', 'ready'], {
          startedOn: '2026-10-01',
          finishedOn: '2026-11-01',
        });

        expect(findUpdates(project, 'done')).toEqual({
          'projects/jumper/finishedOn': null,
        });
      });
    });
  });
});
