import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FirebaseContext } from 'shared/FirebaseContext';
import { createMockFirebaseContext } from 'shared/mockFirebase';
import { CalendarTask, CALENDAR_KEY } from '../../../types';
import { PackingList } from './packingTypes';
import { PackingListLatch } from './PackingListLatch';

const tokyo: CalendarTask = {
  id: 'tokyo',
  parentId: CALENDAR_KEY,
  position: 0,
  description: 'Tokyo',
  category: '✈️',
  dueDate: '2026-12-06',
  endDate: '2026-12-13',
  status: 'ready',
  statusUpdateDate: '2026-12-01',
};

const hobart: PackingList = {
  id: 'hobart',
  description: 'Hobart',
  dueDate: '2026-08-14',
  items: {
    jumper: {
      id: 'jumper',
      description: 'Jumper',
      stage: 'now',
      isPacked: true,
      position: 0,
    },
    toothbrush: {
      id: 'toothbrush',
      description: 'Toothbrush',
      stage: 'leaving',
      isPacked: true,
      position: 0,
    },
  },
};

const tokyoList: PackingList = {
  id: 'tokyo',
  description: 'Tokyo',
  dueDate: '2026-12-06',
  items: {
    shorts: {
      id: 'shorts',
      description: 'Shorts',
      stage: 'now',
      isPacked: false,
      position: 0,
    },
    book: {
      id: 'book',
      description: 'Book',
      stage: 'later',
      isPacked: false,
      position: 0,
    },
  },
};

function renderLatch(lists: Record<string, PackingList>) {
  const storage = createMockFirebaseContext({ packing: lists });
  render(
    <FirebaseContext.Provider value={storage}>
      <PackingListLatch trip={tokyo} />
    </FirebaseContext.Provider>,
  );
}

const openLatch = () =>
  userEvent.click(screen.getByRole('button', { name: 'Tokyo packing list' }));

const getColumn = (name: string) => screen.getByRole('region', { name });

describe('PackingListLatch', () => {
  describe("when the trip doesn't have a list yet", () => {
    describe('and the user starts a new list', () => {
      it('opens an empty board', async () => {
        renderLatch({ hobart });
        await openLatch();

        await userEvent.click(
          screen.getByRole('menuitem', { name: 'New list' }),
        );

        expect(
          within(getColumn('Pack now')).getByRole('textbox', {
            name: 'New item',
          }),
        ).toBeInTheDocument();
      });
    });

    describe('and the user copies a past trip', () => {
      it("puts that trip's items in pack now, unpacked", async () => {
        renderLatch({ hobart });
        await openLatch();

        await userEvent.click(screen.getByRole('menuitem', { name: /Hobart/ }));

        const packNow = within(getColumn('Pack now'));
        expect(
          packNow.getByRole('checkbox', { name: 'Jumper packed' }),
        ).not.toBeChecked();
        expect(
          packNow.getByRole('checkbox', { name: 'Toothbrush packed' }),
        ).not.toBeChecked();
      });
    });
  });

  describe('when the trip has a list', () => {
    describe('the count at the top of the board', () => {
      it('shows how many items are left to pack', async () => {
        renderLatch({ tokyo: tokyoList });
        await openLatch();

        expect(
          screen.getByRole('status', { name: 'Left to pack' }),
        ).toHaveTextContent('2');
      });

      describe('when the user packs an item', () => {
        it('goes down by one', async () => {
          renderLatch({ tokyo: tokyoList });
          await openLatch();

          await userEvent.click(
            screen.getByRole('checkbox', { name: 'Shorts packed' }),
          );

          expect(
            screen.getByRole('status', { name: 'Left to pack' }),
          ).toHaveTextContent('1');
        });
      });
    });

    it('adds new items to pack now', async () => {
      renderLatch({ tokyo: tokyoList });
      await openLatch();

      await userEvent.type(
        screen.getByRole('textbox', { name: 'New item' }),
        'Hat{Enter}',
      );

      expect(
        within(getColumn('Pack now')).getByText('Hat'),
      ).toBeInTheDocument();
    });

    it('moves an item from later to leaving day', async () => {
      renderLatch({ tokyo: tokyoList });
      await openLatch();

      await userEvent.click(
        screen.getByRole('button', { name: 'Move Book to leaving day' }),
      );

      expect(
        within(getColumn('Leaving day')).getByText('Book'),
      ).toBeInTheDocument();
    });

    describe('and the user edits an item', () => {
      it('saves the new description', async () => {
        renderLatch({ tokyo: tokyoList });
        await openLatch();

        await userEvent.click(screen.getByRole('button', { name: 'Book' }));
        const input = screen.getByRole('textbox', { name: 'Book' });
        await userEvent.clear(input);
        await userEvent.type(input, 'Kindle{Enter}');

        expect(
          within(getColumn('Later')).getByText('Kindle'),
        ).toBeInTheDocument();
      });

      describe('and clears the description', () => {
        it('deletes the item', async () => {
          renderLatch({ tokyo: tokyoList });
          await openLatch();
          const bookItem = within(getColumn('Later')).getByRole('listitem');

          await userEvent.click(screen.getByRole('button', { name: 'Book' }));
          const input = screen.getByRole('textbox', { name: 'Book' });
          await userEvent.clear(input);
          await userEvent.type(input, '{Enter}');

          expect(bookItem).not.toBeInTheDocument();
        });
      });
    });

    describe('and the user packs the last item left to pack now', () => {
      it('moves the later items into pack now', async () => {
        renderLatch({ tokyo: tokyoList });
        await openLatch();

        await userEvent.click(
          screen.getByRole('checkbox', { name: 'Shorts packed' }),
        );

        expect(
          within(getColumn('Pack now')).getByText('Book'),
        ).toBeInTheDocument();
      });
    });
  });
});
