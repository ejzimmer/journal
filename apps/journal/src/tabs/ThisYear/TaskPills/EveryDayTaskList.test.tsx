import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FirebaseContext } from 'shared/FirebaseContext';
import { createMockFirebaseContext } from 'shared/mockFirebase';
import { getDateDaysAhead, getToday } from 'shared/dates';
import { DAILY_KEY, DailyTask } from '../../../types';
import { CategoriesContext } from '../../Todo/TodoCategoriesProvider';
import { EveryDayTaskList } from './EveryDayTaskList';

const createTask = (description: string, position: number): DailyTask => ({
  id: description,
  description,
  category: '🪥',
  parentId: DAILY_KEY,
  position,
  type: '毎日',
  status: 'ready',
  lastCompleted: '',
});

const tasks = ['Brush teeth', 'Floss', 'Stretch', 'Read'].map(createTask);

function renderList(seed: Record<string, unknown> = {}) {
  const storage = createMockFirebaseContext({
    today: {
      日: Object.fromEntries(tasks.map((task) => [task.id, task])),
      ...seed,
    },
  });
  render(
    <FirebaseContext.Provider value={storage}>
      <CategoriesContext.Provider value={['🪥']}>
        <EveryDayTaskList />
      </CategoriesContext.Provider>
    </FirebaseContext.Provider>,
  );
}

const getTaskOrder = () =>
  screen
    .getAllByRole('listitem')
    .map((item) => within(item).getByRole('group').getAttribute('aria-label'));

describe('EveryDayTaskList', () => {
  describe('when the user edits a task and pushes the stays home latch', () => {
    it('marks the task as staying home', async () => {
      const user = userEvent.setup();
      renderList();

      await user.click(screen.getByRole('button', { name: 'Floss' }));
      await user.click(
        screen.getByRole('button', { name: 'Floss stays home' }),
      );

      expect(
        screen.getByRole('button', { name: 'Floss stays home' }),
      ).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('while travelling', () => {
    describe('when a task stays home', () => {
      it('shows its stays home latch pushed in', () => {
        renderList({
          日: Object.fromEntries(
            tasks.map((task) => [
              task.id,
              { ...task, staysHome: task.id === 'Stretch' },
            ]),
          ),
          暦: {
            trip: {
              id: 'trip',
              description: 'Tokyo',
              category: '✈️',
              parentId: 'today/暦',
              position: 0,
              dueDate: getToday(),
              endDate: getDateDaysAhead(3),
              status: 'ready',
              statusUpdateDate: getToday(),
            },
          },
        });

        expect(
          screen.getByRole('button', { name: 'Stretch stays home' }),
        ).toHaveAttribute('aria-pressed', 'true');
      });
    });
  });

  it('lists the tasks in position order', () => {
    renderList();

    expect(getTaskOrder()).toEqual(['Brush teeth', 'Floss', 'Stretch', 'Read']);
  });

  describe('when the user ticks a task off', () => {
    it('ticks it off', async () => {
      const user = userEvent.setup();
      renderList();

      await user.click(screen.getByLabelText('Floss done'));

      expect(screen.getByLabelText('Floss done')).toBeChecked();
    });
  });

  describe('when a task has focus', () => {
    describe('and the user presses ArrowDown', () => {
      it('moves the task down one place and keeps it focused', async () => {
        const user = userEvent.setup();
        renderList();

        screen.getByRole('group', { name: 'Floss' }).focus();
        await user.keyboard('{ArrowDown}');

        expect(getTaskOrder()).toEqual([
          'Brush teeth',
          'Stretch',
          'Floss',
          'Read',
        ]);
        expect(screen.getByRole('group', { name: 'Floss' })).toHaveFocus();
      });
    });

    describe('and the user presses ArrowUp', () => {
      it('moves the task up one place and keeps it focused', async () => {
        const user = userEvent.setup();
        renderList();

        screen.getByRole('group', { name: 'Stretch' }).focus();
        await user.keyboard('{ArrowUp}');

        expect(getTaskOrder()).toEqual([
          'Brush teeth',
          'Stretch',
          'Floss',
          'Read',
        ]);
        expect(screen.getByRole('group', { name: 'Stretch' })).toHaveFocus();
      });
    });

    describe('and the user presses Shift+ArrowUp', () => {
      it('moves the task to the top', async () => {
        const user = userEvent.setup();
        renderList();

        screen.getByRole('group', { name: 'Stretch' }).focus();
        await user.keyboard('{Shift>}{ArrowUp}{/Shift}');

        expect(getTaskOrder()).toEqual([
          'Stretch',
          'Brush teeth',
          'Floss',
          'Read',
        ]);
        expect(screen.getByRole('group', { name: 'Stretch' })).toHaveFocus();
      });
    });

    describe('and the user presses Shift+ArrowDown', () => {
      it('moves the task to the bottom', async () => {
        const user = userEvent.setup();
        renderList();

        screen.getByRole('group', { name: 'Floss' }).focus();
        await user.keyboard('{Shift>}{ArrowDown}{/Shift}');

        expect(getTaskOrder()).toEqual([
          'Brush teeth',
          'Stretch',
          'Read',
          'Floss',
        ]);
        expect(screen.getByRole('group', { name: 'Floss' })).toHaveFocus();
      });
    });

    describe('and it is already at the top', () => {
      describe('and the user presses ArrowUp', () => {
        it('keeps the order and the focus', async () => {
          const user = userEvent.setup();
          renderList();

          screen.getByRole('group', { name: 'Brush teeth' }).focus();
          await user.keyboard('{ArrowUp}');

          expect(getTaskOrder()).toEqual([
            'Brush teeth',
            'Floss',
            'Stretch',
            'Read',
          ]);
          expect(
            screen.getByRole('group', { name: 'Brush teeth' }),
          ).toHaveFocus();
        });
      });
    });
  });

  describe("when a task's description button has focus", () => {
    describe('and the user presses ArrowDown', () => {
      it('keeps the order', async () => {
        const user = userEvent.setup();
        renderList();

        screen.getByRole('button', { name: 'Floss' }).focus();
        await user.keyboard('{ArrowDown}');

        expect(getTaskOrder()).toEqual([
          'Brush teeth',
          'Floss',
          'Stretch',
          'Read',
        ]);
      });
    });
  });
});
