import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getToday } from 'shared/dates';
import { renderWithStorage } from 'shared/storageContextTestUtils';
import { CalendarTask, CALENDAR_KEY } from '../../../types';
import { CategoriesContext } from '../../Todo/TodoCategoriesProvider';
import { DueDateTaskPill } from './DueDateTaskPill';

const task: CalendarTask = {
  id: 'rent',
  parentId: CALENDAR_KEY,
  position: 0,
  description: 'Pay rent',
  category: '🛒',
  dueDate: '2026-08-10',
  status: 'ready',
  statusUpdateDate: '2026-08-01',
};

function renderPill(calendarTask: CalendarTask = task) {
  const addItem = jest.fn();
  const updateItem = jest.fn();
  const deleteItem = jest.fn();
  renderWithStorage(
    <CategoriesContext.Provider value={['🛒', '📓']}>
      <DueDateTaskPill task={calendarTask} />
    </CategoriesContext.Provider>,
    { value: { addItem, updateItem, deleteItem } },
  );

  return { addItem, updateItem, deleteItem };
}

describe('DueDateTaskPill', () => {
  describe('due date colour', () => {
    // 2026-10-28 is a Wednesday
    beforeEach(() => {
      jest.useFakeTimers({ advanceTimers: true });
      jest.setSystemTime(new Date('2026-10-28T12:00:00'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    describe.each([
      ['in the past', '2026-10-27', 'overdue'],
      ['today', '2026-10-28', 'due-today'],
      ['later this week', '2026-11-01', 'this-week'],
      ['next week', '2026-11-02', 'later'],
    ])('when the task is due %s', (_, dueDate, dateClass) => {
      it(`marks the date as ${dateClass}`, () => {
        renderPill({ ...task, dueDate });

        expect(screen.getByText(/^\d\d \w{3}$/)).toHaveClass(dateClass);
      });
    });

    describe('when the task is finished', () => {
      it('fades the date whenever it is due', () => {
        renderPill({ ...task, dueDate: '2026-10-27', status: 'finished' });

        expect(screen.getByText('27 Oct')).toHaveClass('finished');
      });
    });

    describe('when the task runs over several days', () => {
      it('shows the start and end dates', () => {
        renderPill({ ...task, dueDate: '2026-11-04', endDate: '2026-11-08' });

        expect(screen.getByText('04 Nov – 08 Nov')).toBeInTheDocument();
      });

      describe.each([
        ['starts later this week', '2026-10-31', '2026-11-03', 'this-week'],
        ['starts next week', '2026-11-02', '2026-11-05', 'later'],
        [
          'has started and not yet ended',
          '2026-10-26',
          '2026-10-30',
          'due-today',
        ],
        ['ended yesterday', '2026-10-20', '2026-10-27', 'overdue'],
      ])('and it %s', (_, dueDate, endDate, dateClass) => {
        it(`marks the dates as ${dateClass}`, () => {
          renderPill({ ...task, dueDate, endDate });

          expect(screen.getByText(/ – /)).toHaveClass(dateClass);
        });
      });

      describe('and it is under way', () => {
        it('fills the dates as far as today', () => {
          renderPill({ ...task, dueDate: '2026-10-26', endDate: '2026-10-30' });

          expect(screen.getByText('26 Oct – 30 Oct')).toHaveStyle({
            '--trip-progress': '60%',
          });
        });
      });
    });
  });

  describe('when the task is ready', () => {
    describe('and the user ticks it off', () => {
      describe('and it repeats', () => {
        const repeatingTask: CalendarTask = {
          ...task,
          dueDate: '2026-08-12',
          repeats: true,
        };

        it('finishes it and adds a repeating copy due a week after its current due date', async () => {
          const user = userEvent.setup();
          const { addItem, updateItem } = renderPill(repeatingTask);

          await user.click(screen.getByLabelText('Pay rent done'));

          expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
            ...repeatingTask,
            status: 'finished',
            statusUpdateDate: getToday(),
            repeats: false,
          });
          expect(addItem).toHaveBeenCalledWith(CALENDAR_KEY, {
            parentId: CALENDAR_KEY,
            position: 0,
            description: 'Pay rent',
            category: '🛒',
            dueDate: '2026-08-19',
            status: 'ready',
            statusUpdateDate: getToday(),
            repeats: true,
          });
        });
      });

      describe('and it repeats over several days', () => {
        it('adds a copy that starts and ends a week later', async () => {
          const user = userEvent.setup();
          const { addItem } = renderPill({
            ...task,
            dueDate: '2026-08-12',
            endDate: '2026-08-14',
            repeats: true,
          });

          await user.click(screen.getByLabelText('Pay rent done'));

          expect(addItem).toHaveBeenCalledWith(
            CALENDAR_KEY,
            expect.objectContaining({
              dueDate: '2026-08-19',
              endDate: '2026-08-21',
            }),
          );
        });
      });

      describe("and it doesn't repeat", () => {
        it('finishes the task without adding another', async () => {
          const user = userEvent.setup();
          const { addItem, updateItem } = renderPill();

          await user.click(screen.getByLabelText('Pay rent done'));

          expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
            ...task,
            status: 'finished',
            statusUpdateDate: getToday(),
          });
          expect(addItem).not.toHaveBeenCalled();
        });
      });
    });

    describe('and the user pushes the pause button', () => {
      it('pauses the task', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill();

        await user.click(
          screen.getByRole('button', { name: 'Pause Pay rent' }),
        );

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...task,
          status: 'paused',
          statusUpdateDate: getToday(),
        });
      });
    });
  });

  describe('when the task is paused', () => {
    const pausedTask: CalendarTask = { ...task, status: 'paused' };

    it('shows the pause button pushed in', () => {
      renderPill(pausedTask);

      expect(
        screen.getByRole('button', { name: 'Pause Pay rent' }),
      ).toHaveAttribute('aria-pressed', 'true');
    });

    describe('and the user pushes the pause button again', () => {
      it('makes the task ready again', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill(pausedTask);

        await user.click(
          screen.getByRole('button', { name: 'Pause Pay rent' }),
        );

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...pausedTask,
          status: 'ready',
          statusUpdateDate: getToday(),
        });
      });
    });

    describe('and the user ticks it off', () => {
      it('finishes the task', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill(pausedTask);

        await user.click(screen.getByLabelText('Pay rent done'));

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...pausedTask,
          status: 'finished',
          statusUpdateDate: getToday(),
        });
      });
    });
  });

  describe('when the task is finished', () => {
    describe('and the user unticks it', () => {
      it('makes the task ready again', async () => {
        const user = userEvent.setup();
        const finishedTask: CalendarTask = { ...task, status: 'finished' };
        const { updateItem } = renderPill(finishedTask);

        await user.click(screen.getByLabelText('Pay rent done'));

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...finishedTask,
          status: 'ready',
          statusUpdateDate: getToday(),
        });
      });
    });
  });

  describe('in edit mode', () => {
    describe('when the user changes the description and presses Enter', () => {
      it('saves the new description', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill();

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        const input = screen.getByRole('textbox', { name: 'Description' });
        await user.clear(input);
        await user.type(input, 'Pay rent and bills{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...task,
          description: 'Pay rent and bills',
        });
      });
    });

    describe('when the user changes the due date and presses Enter', () => {
      it('saves the new due date', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill();

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        const dateInput = screen.getByLabelText('Due date');
        await user.clear(dateInput);
        await user.type(dateInput, '2026-08-15');
        await user.keyboard('{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...task,
          dueDate: '2026-08-15',
        });
      });
    });

    describe('when the user adds an end date and presses Enter', () => {
      it('saves the end date', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill();

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        await user.click(screen.getByRole('button', { name: 'Add end date' }));
        await user.type(screen.getByLabelText('End date'), '2026-08-12');
        await user.keyboard('{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...task,
          endDate: '2026-08-12',
        });
      });
    });

    describe('when the user clears the end date and presses Enter', () => {
      it('makes it a one-day task', async () => {
        const user = userEvent.setup();
        const { updateItem } = renderPill({ ...task, endDate: '2026-08-12' });

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        await user.clear(screen.getByLabelText('End date'));
        await user.keyboard('{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, task);
      });
    });

    describe('when the user sets the end date before the due date', () => {
      it('keeps the end date it had', async () => {
        const user = userEvent.setup();
        const multiDayTask = { ...task, endDate: '2026-08-12' };
        const { updateItem } = renderPill(multiDayTask);

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        const description = screen.getByRole('textbox', {
          name: 'Description',
        });
        await user.type(description, ' and bills');
        const endDate = screen.getByLabelText('End date');
        await user.clear(endDate);
        await user.type(endDate, '2026-08-01');
        await user.keyboard('{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...multiDayTask,
          description: 'Pay rent and bills',
        });
      });
    });

    describe('when the user moves the due date past the end date', () => {
      it('keeps the dates it had', async () => {
        const user = userEvent.setup();
        const multiDayTask = { ...task, endDate: '2026-08-12' };
        const { updateItem } = renderPill(multiDayTask);

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        await user.type(
          screen.getByRole('textbox', { name: 'Description' }),
          ' and bills',
        );
        const dueDate = screen.getByLabelText('Due date');
        await user.clear(dueDate);
        await user.type(dueDate, '2026-08-20');
        await user.keyboard('{Enter}');

        expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
          ...multiDayTask,
          description: 'Pay rent and bills',
        });
      });
    });

    describe('when the task is travel', () => {
      describe('and the user clears its end date and presses Enter', () => {
        it('keeps the end date it had', async () => {
          const user = userEvent.setup();
          const trip = {
            ...task,
            category: '✈️',
            description: 'Tokyo',
            endDate: '2026-08-15',
          };
          const { updateItem } = renderPill(trip);

          await user.click(screen.getByRole('button', { name: 'Tokyo' }));
          await user.type(
            screen.getByRole('textbox', { name: 'Description' }),
            ' and Kyoto',
          );
          await user.clear(screen.getByLabelText('End date'));
          await user.keyboard('{Enter}');

          expect(updateItem).toHaveBeenCalledWith(CALENDAR_KEY, {
            ...trip,
            description: 'Tokyo and Kyoto',
          });
        });
      });
    });

    describe('when the user clears the description and presses Enter', () => {
      it('deletes the task', async () => {
        const user = userEvent.setup();
        const { deleteItem } = renderPill();

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        await user.clear(screen.getByRole('textbox', { name: 'Description' }));
        await user.keyboard('{Enter}');

        expect(deleteItem).toHaveBeenCalledWith(CALENDAR_KEY, task);
      });
    });

    describe('when the user presses Escape', () => {
      it('closes the editor', async () => {
        const user = userEvent.setup();
        renderPill();

        await user.click(screen.getByRole('button', { name: 'Pay rent' }));
        const input = screen.getByRole('textbox', { name: 'Description' });
        await user.keyboard('{Escape}');

        expect(input).not.toBeInTheDocument();
      });
    });
  });
});
