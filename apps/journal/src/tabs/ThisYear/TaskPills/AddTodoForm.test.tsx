import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getToday } from 'shared/dates';
import { renderWithStorage } from 'shared/storageContextTestUtils';
import { CategoriesContext } from '../../Todo/TodoCategoriesProvider';
import { AddTodoForm } from './AddTodoForm';
import { CALENDAR_KEY, DAILY_KEY, ONCE_KEY, WEEKLY_KEY } from '../../../types';

function renderForm(
  lists: Record<string, unknown> = {},
  userOptions: Parameters<typeof userEvent.setup>[0] = {},
) {
  const addItem = jest.fn();
  renderWithStorage(
    <CategoriesContext.Provider value={['🛒']}>
      <AddTodoForm />
    </CategoriesContext.Provider>,
    {
      value: {
        addItem,
        useValue: <T,>(key?: string) => ({
          value: key ? (lists[key] as T) : undefined,
          loading: false,
          synced: true,
        }),
      },
    },
  );

  return { addItem, user: userEvent.setup(userOptions) };
}

describe('AddTodoForm', () => {
  describe('when the user types a description and presses Enter', () => {
    it('adds a ready one-off task to the end of the one-off list', async () => {
      const { addItem, user } = renderForm({
        [ONCE_KEY]: { bank: { id: 'bank', position: 4 } },
      });

      await user.type(
        screen.getByRole('textbox', { name: 'Description' }),
        'Post the parcel{Enter}',
      );

      expect(addItem).toHaveBeenCalledWith(ONCE_KEY, {
        description: 'Post the parcel',
        category: expect.any(String),
        position: 5,
        type: '一度',
        status: 'ready',
        lastCompleted: getToday(),
      });
    });

    it('clears the description, ready for the next task', async () => {
      const { user } = renderForm();
      const description = screen.getByRole('textbox', { name: 'Description' });

      await user.type(description, 'Post the parcel{Enter}');

      expect(description).toHaveValue('');
    });
  });

  describe('when the user submits without a description', () => {
    it('adds nothing', async () => {
      const { addItem, user } = renderForm();

      await user.click(screen.getByRole('button', { name: 'Create' }));

      expect(addItem).not.toHaveBeenCalled();
    });
  });

  describe('when the user switches to 毎日 and adds a task', () => {
    it('adds it to the daily list', async () => {
      const { addItem, user } = renderForm();

      await user.click(screen.getByRole('radio', { name: '毎日' }));
      await user.type(
        screen.getByRole('textbox', { name: 'Description' }),
        'Take vitamins{Enter}',
      );

      expect(addItem).toHaveBeenCalledWith(
        DAILY_KEY,
        expect.objectContaining({ type: '毎日', status: 'ready' }),
      );
    });
  });

  describe('when the user switches to 毎週', () => {
    describe('and adds a task with a frequency', () => {
      it('adds it to the weekly list with nothing done yet', async () => {
        const { addItem, user } = renderForm();

        await user.click(screen.getByRole('radio', { name: '毎週' }));
        const frequency = screen.getByRole('spinbutton', { name: 'Frequency' });
        await user.clear(frequency);
        await user.type(frequency, '3');
        await user.type(
          screen.getByRole('textbox', { name: 'Description' }),
          'Go for a run{Enter}',
        );

        expect(addItem).toHaveBeenCalledWith(
          WEEKLY_KEY,
          expect.objectContaining({ frequency: 3, completed: [] }),
        );
      });
    });

    describe('and clears the frequency before submitting', () => {
      it('adds nothing', async () => {
        const { addItem, user } = renderForm();

        await user.click(screen.getByRole('radio', { name: '毎週' }));
        await user.clear(screen.getByRole('spinbutton', { name: 'Frequency' }));
        await user.type(
          screen.getByRole('textbox', { name: 'Description' }),
          'Go for a run{Enter}',
        );

        expect(addItem).not.toHaveBeenCalled();
      });
    });
  });

  describe('when the user switches to 期日', () => {
    const typeDates = async (
      user: ReturnType<typeof userEvent.setup>,
      text: string,
    ) => {
      const dates = screen.getByRole('textbox', { name: 'Dates' });
      await user.clear(dates);
      await user.type(dates, text);
    };

    const fillInDueDateTask = async (
      user: ReturnType<typeof userEvent.setup>,
      dates = '14/12/2026',
    ) => {
      await user.click(screen.getByRole('radio', { name: '期日' }));
      await typeDates(user, dates);
      await user.type(
        screen.getByRole('textbox', { name: 'Description' }),
        'Renew passport',
      );
    };

    describe('and adds a task due in the future', () => {
      it('adds a ready task', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user, '26/03/2027');
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).toHaveBeenCalledWith(
          CALENDAR_KEY,
          expect.objectContaining({ dueDate: '2027-03-26', status: 'ready' }),
        );
      });
    });

    describe('and presses Repeats before adding a task', () => {
      it('adds a repeating task to the due date list', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user);
        await user.click(screen.getByRole('button', { name: 'Repeats' }));
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).toHaveBeenCalledWith(
          CALENDAR_KEY,
          expect.objectContaining({
            description: 'Renew passport',
            dueDate: '2026-12-14',
            repeats: true,
          }),
        );
      });
    });

    describe('and types a date range', () => {
      it('adds a task that runs from the first date to the second', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user, '14/12/2026 - 16/12/2026');
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).toHaveBeenCalledWith(
          CALENDAR_KEY,
          expect.objectContaining({
            dueDate: '2026-12-14',
            endDate: '2026-12-16',
          }),
        );
      });
    });

    describe('and types something that is not a date', () => {
      it('adds nothing', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user, 'next week');
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).not.toHaveBeenCalled();
      });
    });

    describe('and opens the calendar after typing a date in another month', () => {
      it('shows the month of the typed date', async () => {
        const { user } = renderForm();

        await user.click(screen.getByRole('radio', { name: '期日' }));
        await typeDates(user, '14/3/2027');
        await user.click(screen.getByRole('button', { name: 'Pick dates' }));

        expect(
          screen.getByRole('button', { name: '14 Mar 2027' }),
        ).toBeInTheDocument();
      });
    });

    describe('and picks a range from the calendar', () => {
      it('shows the range in the dates field', async () => {
        const { user } = renderForm();

        await fillInDueDateTask(user);
        await user.click(screen.getByRole('button', { name: 'Pick dates' }));
        await user.click(screen.getByRole('button', { name: '20 Dec 2026' }));
        await user.click(screen.getByRole('button', { name: '24 Dec 2026' }));

        expect(
          screen.getByRole<HTMLInputElement>('textbox', { name: 'Dates' })
            .value,
        ).toMatch(/^20\/12(\/2026)? - 24\/12$/);
      });

      it('adds a task that runs across the picked range', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user);
        await user.click(screen.getByRole('button', { name: 'Pick dates' }));
        await user.click(screen.getByRole('button', { name: '20 Dec 2026' }));
        await user.click(screen.getByRole('button', { name: '24 Dec 2026' }));
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).toHaveBeenCalledWith(
          CALENDAR_KEY,
          expect.objectContaining({
            dueDate: '2026-12-20',
            endDate: '2026-12-24',
          }),
        );
      });
    });

    describe('and picks the travel category', () => {
      const pickTravel = async (user: ReturnType<typeof userEvent.setup>) => {
        const category = screen.getByRole('combobox', { name: 'Category' });
        await user.clear(category);
        await user.type(category, '✈️{Enter}');
      };

      describe('and submits without an end date', () => {
        it('adds nothing', async () => {
          const { addItem, user } = renderForm();

          await fillInDueDateTask(user);
          await pickTravel(user);
          await user.click(screen.getByRole('button', { name: 'Create' }));

          expect(addItem).not.toHaveBeenCalled();
        });
      });

      describe('and fills in the end date', () => {
        it('adds a task that runs from the due date to the end date', async () => {
          const { addItem, user } = renderForm();

          await fillInDueDateTask(user, '14/12/2026 - 20/12/2026');
          await pickTravel(user);
          await user.click(screen.getByRole('button', { name: 'Create' }));

          expect(addItem).toHaveBeenCalledWith(
            CALENDAR_KEY,
            expect.objectContaining({
              category: '✈️',
              dueDate: '2026-12-14',
              endDate: '2026-12-20',
            }),
          );
        });
      });
    });

    describe('and leaves Repeats unpressed', () => {
      it('adds a task that only happens once', async () => {
        const { addItem, user } = renderForm();

        await fillInDueDateTask(user);
        await user.click(screen.getByRole('button', { name: 'Create' }));

        expect(addItem).toHaveBeenCalledWith(
          CALENDAR_KEY,
          expect.objectContaining({ repeats: false }),
        );
      });
    });
  });

  describe('when the user types a description and then switches type', () => {
    it('keeps the description', async () => {
      const { user } = renderForm();

      await user.type(
        screen.getByRole('textbox', { name: 'Description' }),
        'Renew passport',
      );
      await user.click(screen.getByRole('radio', { name: '期日' }));

      expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue(
        'Renew passport',
      );
    });
  });
});
