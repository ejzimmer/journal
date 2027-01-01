import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStorage } from 'shared/storageContextTestUtils';
import { ProjectDetails, PROJECTS_KEY, ProjectSubtask } from '../../types';
import { getToday } from 'shared/dates';
import { Projects } from '.';

const createProject = (
  id: string,
  position: number,
  status: ProjectDetails['status'],
  extra: Partial<ProjectDetails> = {},
): ProjectDetails => ({
  id,
  parentId: PROJECTS_KEY,
  description: id,
  category: '🧶',
  status,
  position,
  ...extra,
});

const createSubtasks = (
  statuses: ProjectSubtask['status'][],
): Record<string, ProjectSubtask> =>
  Object.fromEntries(
    statuses.map((status, index) => [
      `subtask-${index}`,
      {
        id: `subtask-${index}`,
        description: `Subtask ${index}`,
        category: '🧶',
        status,
        position: index,
      },
    ]),
  );

function renderProjects(projects: ProjectDetails[]) {
  const updateList = jest.fn();
  const updateItem = jest.fn();
  renderWithStorage(<Projects />, {
    value: {
      updateList,
      updateItem,
      useValue: <T,>(key?: string) => ({
        value: (key === PROJECTS_KEY
          ? Object.fromEntries(projects.map((project) => [project.id, project]))
          : undefined) as T | undefined,
        loading: false,
        synced: false,
      }),
    },
  });

  return { updateList, updateItem };
}

describe('Projects', () => {
  describe('order', () => {
    describe('when projects are stored with statuses mixed together', () => {
      it('shows the in progress projects, then the ready ones, then the done ones', () => {
        renderProjects([
          createProject('sewing', 0, 'ready'),
          createProject('weaving', 1, 'done', { completedAt: getToday() }),
          createProject('knitting', 2, 'in_progress'),
          createProject('quilting', 3, 'ready'),
          createProject('spinning', 4, 'in_progress'),
        ]);

        expect(
          screen
            .getAllByRole('button', { name: 'project' })
            .map((project) => project.textContent),
        ).toEqual(['knitting', 'spinning', 'sewing', 'quilting', 'weaving']);
      });
    });
  });

  describe('moving projects', () => {
    beforeEach(() => {
      jest.useFakeTimers({ advanceTimers: true });
      jest.setSystemTime(new Date('2027-02-10'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const projects = [
      createProject('knitting', 0, 'in_progress'),
      createProject('sewing', 1, 'in_progress'),
      createProject('quilting', 2, 'ready'),
      createProject('weaving', 3, 'ready'),
      createProject('spinning', 4, 'done'),
    ];

    async function moveProject(projectName: string, target: string) {
      const user = userEvent.setup();
      const listItem = screen
        .getAllByRole('listitem')
        .find((item) => within(item).queryByText(projectName));
      if (!listItem) throw new Error(`No project called ${projectName}`);

      await user.click(
        within(listItem).getByRole('button', { name: 'Move to another list' }),
      );
      await user.click(within(listItem).getByRole('button', { name: target }));
    }

    describe('a future project', () => {
      describe('when moved to the doing queue', () => {
        it('goes to the end of the queue', async () => {
          const { updateList } = renderProjects(projects);

          await moveProject('weaving', 'Move to Doing');

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).map(
              ({ id, status }) => `${id}:${status}`,
            ),
          ).toEqual([
            'knitting:in_progress',
            'sewing:in_progress',
            'weaving:in_progress',
            'quilting:ready',
            'spinning:done',
          ]);
        });
      });
    });

    describe('a project in the doing queue', () => {
      describe('when moved to the start of the queue', () => {
        it('goes before the other queued projects', async () => {
          const { updateList } = renderProjects(projects);

          await moveProject('sewing', 'Move to start of Doing');

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).map(
              ({ id, status }) => `${id}:${status}`,
            ),
          ).toEqual([
            'sewing:in_progress',
            'knitting:in_progress',
            'quilting:ready',
            'weaving:ready',
            'spinning:done',
          ]);
        });
      });

      describe('when moved out of the queue', () => {
        it('goes to the end of the future projects', async () => {
          const { updateList } = renderProjects(projects);

          await moveProject('knitting', 'Move to Future');

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).map(
              ({ id, status }) => `${id}:${status}`,
            ),
          ).toEqual([
            'sewing:in_progress',
            'quilting:ready',
            'weaving:ready',
            'knitting:ready',
            'spinning:done',
          ]);
        });
      });

      describe('when moved to the end of the queue', () => {
        it('goes after the other queued projects', async () => {
          const { updateList } = renderProjects(projects);

          await moveProject('knitting', 'Move to end of Doing');

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).map(
              ({ id, status }) => `${id}:${status}`,
            ),
          ).toEqual([
            'sewing:in_progress',
            'knitting:in_progress',
            'quilting:ready',
            'weaving:ready',
            'spinning:done',
          ]);
        });
      });

      describe('when moved to done', () => {
        it('goes to the end of done with today as the date it was finished', async () => {
          const { updateList } = renderProjects(projects);

          await moveProject('knitting', 'Move to Done');

          const movedProjects = updateList.mock.lastCall[1] as ProjectDetails[];
          expect(
            movedProjects.map(({ id, status }) => `${id}:${status}`),
          ).toEqual([
            'sewing:in_progress',
            'quilting:ready',
            'weaving:ready',
            'spinning:done',
            'knitting:done',
          ]);
          expect(
            movedProjects.find(({ id }) => id === 'knitting')?.completedAt,
          ).toBe('2027-02-10');
        });
      });
    });

    describe('a done project', () => {
      describe('when moved to the future projects', () => {
        it('goes to the end of them and drops the finish date', async () => {
          const { updateList } = renderProjects([
            createProject('quilting', 0, 'ready'),
            createProject('spinning', 1, 'done', {
              completedAt: '2027-02-01',
            }),
          ]);

          await moveProject('spinning', 'Move to Future');

          expect(updateList.mock.lastCall[1]).toEqual([
            createProject('quilting', 0, 'ready'),
            createProject('spinning', 1, 'ready'),
          ]);
        });
      });
    });
  });

  describe('filtering', () => {
    const projects = [
      createProject('Knit a hat', 0, 'in_progress', { category: '🧶' }),
      createProject('Book flights', 1, 'ready', { category: '✈️' }),
      createProject('Knit socks', 2, 'ready', { category: '🧶' }),
      createProject('Pack for Tokyo', 3, 'ready', {
        category: '✈️',
        subtasks: {
          adapter: {
            id: 'adapter',
            description: 'Buy a plug adapter',
            category: '✈️',
            status: 'ready',
            position: 0,
          },
        },
      }),
    ];

    const getShownProjectNames = () =>
      screen
        .getAllByRole('button', { name: 'project' })
        .filter((project) => !project.closest('.filtered-out'))
        .map((project) => project.textContent);

    describe('by category', () => {
      it('offers only the categories that have projects', () => {
        renderProjects(projects);

        expect(
          screen
            .getAllByRole('checkbox', { name: /^Filter by/ })
            .map((checkbox) => checkbox.getAttribute('aria-label')),
        ).toEqual(['Filter by 🧶', 'Filter by ✈️']);
      });

      describe('when a category is checked', () => {
        it('shows only the projects in it', async () => {
          const user = userEvent.setup();
          renderProjects(projects);

          await user.click(
            screen.getByRole('checkbox', { name: 'Filter by ✈️' }),
          );

          expect(getShownProjectNames()).toEqual([
            'Book flights',
            'Pack for Tokyo',
          ]);
        });
      });
    });

    describe('by search', () => {
      describe('when a search is typed', () => {
        it('shows only the projects whose names contain it, ignoring case', async () => {
          const user = userEvent.setup();
          renderProjects(projects);

          await user.type(
            screen.getByRole('searchbox', { name: 'Search projects' }),
            'knit',
          );

          expect(getShownProjectNames()).toEqual(['Knit a hat', 'Knit socks']);
        });

        describe('and it matches the text of a subtask', () => {
          it("shows the subtask's project", async () => {
            const user = userEvent.setup();
            renderProjects(projects);

            await user.type(
              screen.getByRole('searchbox', { name: 'Search projects' }),
              'ADAPTER',
            );

            expect(getShownProjectNames()).toEqual(['Pack for Tokyo']);
          });
        });

        describe('and a category is checked too', () => {
          it('shows only the projects that match both', async () => {
            const user = userEvent.setup();
            renderProjects(projects);

            await user.click(
              screen.getByRole('checkbox', { name: 'Filter by ✈️' }),
            );
            await user.type(
              screen.getByRole('searchbox', { name: 'Search projects' }),
              'tokyo',
            );

            expect(getShownProjectNames()).toEqual(['Pack for Tokyo']);
          });
        });
      });
    });

    describe('when the filters are cleared', () => {
      it('shows every project and empties the search', async () => {
        const user = userEvent.setup();
        renderProjects(projects);
        const search = screen.getByRole('searchbox', {
          name: 'Search projects',
        });
        await user.click(
          screen.getByRole('checkbox', { name: 'Filter by ✈️' }),
        );
        await user.type(search, 'tokyo');

        await user.click(screen.getByRole('button', { name: 'Clear filters' }));

        expect(getShownProjectNames()).toEqual([
          'Knit a hat',
          'Book flights',
          'Knit socks',
          'Pack for Tokyo',
        ]);
        expect(search).toHaveValue('');
      });
    });
  });

  describe('dimming', () => {
    describe('when every subtask of a project is done', () => {
      const renderFinishedProject = () =>
        renderProjects([
          createProject('knitting', 0, 'in_progress', {
            subtasks: createSubtasks(['done', 'done']),
          }),
        ]);

      it('dims the card', () => {
        renderFinishedProject();

        expect(screen.getByText('knitting').closest('.project')).toHaveClass(
          'dimmed',
        );
      });

      describe('and its subtasks are opened', () => {
        it('brightens the card', async () => {
          const user = userEvent.setup();
          renderFinishedProject();
          const card = screen.getByText('knitting').closest('.project');

          await user.click(
            within(card as HTMLElement).getByRole('button', {
              name: 'Show subtasks',
            }),
          );

          expect(card).not.toHaveClass('dimmed');
        });
      });
    });

    describe('when a project has a subtask still to do', () => {
      it('leaves the card bright', () => {
        renderProjects([
          createProject('knitting', 0, 'in_progress', {
            subtasks: createSubtasks(['done', 'ready']),
          }),
        ]);

        expect(
          screen.getByText('knitting').closest('.project'),
        ).not.toHaveClass('dimmed');
      });
    });
  });

  describe('years', () => {
    beforeEach(() => {
      jest.useFakeTimers({ advanceTimers: true });
      jest.setSystemTime(new Date('2027-02-10'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    describe('when projects were finished in earlier years', () => {
      const projects = [
        createProject('knitting', 0, 'in_progress'),
        createProject('sewing', 1, 'ready'),
        createProject('quilting', 2, 'done', { completedAt: '2027-01-20' }),
        createProject('weaving', 3, 'done', { completedAt: '2025-06-01' }),
        createProject('spinning', 4, 'done'),
      ];

      it('has a tab for this year and each year a project was finished, newest first', () => {
        renderProjects(projects);

        expect(
          screen.getAllByRole('tab').map((tab) => tab.textContent),
        ).toEqual(['2027', '2026', '2025']);
      });

      describe('and this year is selected', () => {
        it('shows the unfinished projects and the ones finished this year', () => {
          renderProjects(projects);

          expect(
            screen
              .getAllByRole('button', { name: 'project' })
              .map((project) => project.textContent),
          ).toEqual(['knitting', 'sewing', 'quilting']);
        });
      });

      describe('and an earlier year is selected', () => {
        it('shows only the projects finished that year', async () => {
          const user = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
          });
          renderProjects(projects);

          await user.click(screen.getByRole('tab', { name: '2025' }));

          expect(
            screen
              .getAllByRole('button', { name: 'project' })
              .map((project) => project.textContent),
          ).toEqual(['weaving']);
        });

        describe('when a completed project has no finish date', () => {
          it('counts it as finished in 2026', async () => {
            const user = userEvent.setup({
              advanceTimers: jest.advanceTimersByTime,
            });
            renderProjects(projects);

            await user.click(screen.getByRole('tab', { name: '2026' }));

            expect(
              screen
                .getAllByRole('button', { name: 'project' })
                .map((project) => project.textContent),
            ).toEqual(['spinning']);
          });
        });

        it('hides the add project form', async () => {
          const user = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
          });
          renderProjects(projects);
          const addDescription = screen.getByRole('textbox', {
            name: 'Description',
          });

          await user.click(screen.getByRole('tab', { name: '2026' }));

          expect(addDescription).not.toBeInTheDocument();
        });
      });
    });
  });

  describe('with the date fixed', () => {
    beforeEach(() => {
      jest.useFakeTimers({ advanceTimers: true });
      jest.setSystemTime(new Date('2027-02-10'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    describe('starting a project', () => {
      describe('when an unstarted project in the doing queue is started', () => {
        it('records today as the date it was started', async () => {
          const user = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
          });
          const knitting = createProject('knitting', 0, 'in_progress');
          const { updateItem } = renderProjects([knitting]);

          await user.click(screen.getByRole('button', { name: 'Start' }));

          expect(updateItem).toHaveBeenCalledWith(PROJECTS_KEY, {
            ...knitting,
            startedOn: '2027-02-10',
          });
        });
      });

      describe('when a queued project has a subtask done but no start date', () => {
        it('records today as the date it was started', () => {
          const { updateList } = renderProjects([
            createProject('knitting', 0, 'in_progress', {
              subtasks: createSubtasks(['done', 'ready']),
            }),
          ]);

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).find(
              ({ id }) => id === 'knitting',
            )?.startedOn,
          ).toBe('2027-02-10');
        });
      });

      describe('when a future project has a start date', () => {
        it('drops the date', () => {
          const { updateList } = renderProjects([
            createProject('knitting', 0, 'ready', { startedOn: '2027-02-01' }),
          ]);

          expect(
            (updateList.mock.lastCall[1] as ProjectDetails[]).find(
              ({ id }) => id === 'knitting',
            ),
          ).toEqual(createProject('knitting', 0, 'ready'));
        });
      });
    });

    describe('finishing a project', () => {
      describe('by hand', () => {
        describe('when it is ticked off', () => {
          it('moves it to done with today as the date it was finished', async () => {
            const user = userEvent.setup({
              advanceTimers: jest.advanceTimersByTime,
            });
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'in_progress'),
            ]);

            await user.click(
              within(screen.getByRole('listitem')).getByRole('checkbox'),
            );

            expect(
              (updateList.mock.lastCall[1] as ProjectDetails[]).find(
                ({ id }) => id === 'knitting',
              ),
            ).toEqual(
              createProject('knitting', 0, 'done', {
                completedAt: '2027-02-10',
              }),
            );
          });
        });

        describe('when a finished project is unticked', () => {
          it('moves it to the future projects and drops the finish date', async () => {
            const user = userEvent.setup({
              advanceTimers: jest.advanceTimersByTime,
            });
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'done', {
                completedAt: '2027-02-01',
              }),
            ]);

            await user.click(
              within(screen.getByRole('listitem')).getByRole('checkbox'),
            );

            expect(
              (updateList.mock.lastCall[1] as ProjectDetails[]).find(
                ({ id }) => id === 'knitting',
              ),
            ).toEqual(createProject('knitting', 0, 'ready'));
          });
        });
      });

      describe('from its subtasks', () => {
        describe('when it was ticked off by hand with subtasks still to do', () => {
          it('stays done', () => {
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'done', {
                startedOn: '2027-01-01',
                completedAt: '2027-02-01',
                subtasks: createSubtasks(['done', 'ready']),
              }),
            ]);

            expect(updateList).not.toHaveBeenCalled();
          });
        });

        describe('when it was unticked by hand with every subtask done', () => {
          it('stays out of done', () => {
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'ready', {
                allSubtasksDone: true,
                subtasks: createSubtasks(['done', 'done']),
              }),
            ]);

            expect(updateList).not.toHaveBeenCalled();
          });
        });

        describe('when every subtask is done', () => {
          it('moves it to done with today as the date it was finished', () => {
            const subtasks = createSubtasks(['done', 'done']);
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'in_progress', {
                startedOn: '2027-02-01',
                subtasks,
              }),
              createProject('sewing', 1, 'done', {
                completedAt: '2027-01-05',
              }),
            ]);

            expect(
              (updateList.mock.lastCall[1] as ProjectDetails[]).map(
                (project) => project.id,
              ),
            ).toEqual(['sewing', 'knitting']);
            expect(
              (updateList.mock.lastCall[1] as ProjectDetails[]).find(
                ({ id }) => id === 'knitting',
              ),
            ).toMatchObject({
              status: 'done',
              completedAt: '2027-02-10',
              allSubtasksDone: true,
            });
          });
        });

        describe('when a subtask of a finished project is unticked', () => {
          it('moves it back to the doing queue and drops the finish date', () => {
            const { updateList } = renderProjects([
              createProject('knitting', 0, 'done', {
                startedOn: '2027-01-01',
                completedAt: '2027-02-01',
                allSubtasksDone: true,
                subtasks: createSubtasks(['done', 'ready']),
              }),
            ]);

            expect(
              (updateList.mock.lastCall[1] as ProjectDetails[]).find(
                ({ id }) => id === 'knitting',
              ),
            ).toEqual(
              createProject('knitting', 0, 'in_progress', {
                startedOn: '2027-01-01',
                subtasks: createSubtasks(['done', 'ready']),
              }),
            );
          });
        });
      });
    });
  });
});
