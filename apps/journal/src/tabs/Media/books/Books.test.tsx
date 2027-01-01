import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithMediaStorage } from '../mediaStorageTestUtils';
import { MediaStorageContextType } from '../MediaStorageContext';
import { BookDetails, SeriesDetails } from '../types';
import { Books } from './Books';
import { getToday } from 'shared/dates';

const guardsGuards: BookDetails = {
  id: 'book-guards',
  type: 'book',
  title: 'Guards! Guards!',
};
const menAtArms: BookDetails = {
  id: 'book-men-at-arms',
  type: 'book',
  title: 'Men at Arms',
};
const feetOfClay: BookDetails = {
  id: 'book-feet-of-clay',
  type: 'book',
  title: 'Feet of Clay',
};

const theWatchSeries: SeriesDetails<BookDetails> = {
  id: 'series-watch',
  type: 'series',
  name: 'City Watch',
  items: {
    [guardsGuards.id]: guardsGuards,
    [menAtArms.id]: menAtArms,
    [feetOfClay.id]: feetOfClay,
  },
};

function renderBooks() {
  return renderWithMediaStorage(<Books />, {
    books: [theWatchSeries],
    bookSeries: [theWatchSeries],
  });
}

function getReorderedIds(
  reorderSeries: MediaStorageContextType['reorderSeries'],
) {
  const [series, items] = jest.mocked(reorderSeries).mock.calls[0];
  return { seriesId: series.id, itemIds: items.map(({ id }) => id) };
}

describe('Books', () => {
  describe('shelf order', () => {
    describe('when single books and series are mixed', () => {
      it('shows them in the order they are stored', () => {
        const mort: BookDetails = {
          id: 'book-mort',
          type: 'book',
          title: 'Mort',
        };
        const nation: BookDetails = {
          id: 'book-nation',
          type: 'book',
          title: 'Nation',
        };
        renderWithMediaStorage(<Books />, {
          books: [mort, theWatchSeries, nation],
          bookSeries: [theWatchSeries],
        });

        expect(
          screen
            .getAllByRole('button', { name: /, unread$/ })
            .map((spine) => spine.getAttribute('aria-label')?.split(',')[0]),
        ).toEqual([
          'Mort',
          'Guards! Guards!',
          'Men at Arms',
          'Feet of Clay',
          'Nation',
        ]);
      });
    });
  });

  describe('reordering a series with the keyboard', () => {
    describe('when ArrowLeft is pressed on a book', () => {
      it('moves the book one place earlier', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Men at Arms,/ }).focus();
        await user.keyboard('{ArrowLeft}');

        expect(getReorderedIds(storageContext.reorderSeries)).toEqual({
          seriesId: theWatchSeries.id,
          itemIds: [menAtArms.id, guardsGuards.id, feetOfClay.id],
        });
      });
    });

    describe('when ArrowRight is pressed on a book', () => {
      it('moves the book one place later', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Men at Arms,/ }).focus();
        await user.keyboard('{ArrowRight}');

        expect(getReorderedIds(storageContext.reorderSeries)).toEqual({
          seriesId: theWatchSeries.id,
          itemIds: [guardsGuards.id, feetOfClay.id, menAtArms.id],
        });
      });
    });

    describe('when Shift is held', () => {
      it('moves the book to the start with ArrowLeft', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Feet of Clay,/ }).focus();
        await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');

        expect(getReorderedIds(storageContext.reorderSeries)).toEqual({
          seriesId: theWatchSeries.id,
          itemIds: [feetOfClay.id, guardsGuards.id, menAtArms.id],
        });
      });

      it('moves the book to the end with ArrowRight', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Guards! Guards!,/ }).focus();
        await user.keyboard('{Shift>}{ArrowRight}{/Shift}');

        expect(getReorderedIds(storageContext.reorderSeries)).toEqual({
          seriesId: theWatchSeries.id,
          itemIds: [menAtArms.id, feetOfClay.id, guardsGuards.id],
        });
      });
    });

    describe('when the book is already first', () => {
      it('leaves the order alone on ArrowLeft', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Guards! Guards!,/ }).focus();
        await user.keyboard('{ArrowLeft}');

        expect(storageContext.reorderSeries).not.toHaveBeenCalled();
      });
    });

    describe('when the book is already last', () => {
      it('leaves the order alone on ArrowRight', async () => {
        const user = userEvent.setup();
        const { storageContext } = renderBooks();

        screen.getByRole('button', { name: /^Feet of Clay,/ }).focus();
        await user.keyboard('{ArrowRight}');

        expect(storageContext.reorderSeries).not.toHaveBeenCalled();
      });
    });
  });

  describe('changing status', () => {
    function renderSingleBook(book: BookDetails) {
      return renderWithMediaStorage(<Books />, { books: [book] });
    }

    describe('when the book is unread', () => {
      it.each(['reading', 'listening'] as const)(
        'lets you choose %s',
        async (status) => {
          const user = userEvent.setup();
          const { storageContext } = renderSingleBook(guardsGuards);

          await user.click(
            screen.getByRole('button', { name: /^Guards! Guards!: unread/ }),
          );
          await user.click(screen.getByRole('button', { name: status }));

          expect(storageContext.updateMedia).toHaveBeenCalledWith({
            ...guardsGuards,
            status,
          });
        },
      );
    });

    describe.each(['reading', 'listening'] as const)(
      'when the book is %s',
      (status) => {
        it('marks it read', async () => {
          const user = userEvent.setup();
          const book: BookDetails = { ...guardsGuards, status };
          const { storageContext } = renderSingleBook(book);

          await user.click(
            screen.getByRole('button', {
              name: `Guards! Guards!: ${status}. Change to read`,
            }),
          );

          expect(storageContext.updateMedia).toHaveBeenCalledWith({
            ...book,
            status: 'read',
          });
        });
      },
    );

    describe('when the book is read', () => {
      it('marks it unread', async () => {
        const user = userEvent.setup();
        const book: BookDetails = {
          ...guardsGuards,
          status: 'read',
          completedAt: getToday(),
        };
        const { storageContext } = renderSingleBook(book);

        await user.click(
          screen.getByRole('button', {
            name: 'Guards! Guards!: read. Change to unread',
          }),
        );

        expect(storageContext.updateMedia).toHaveBeenCalledWith({
          ...book,
          status: 'unread',
        });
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

    const createReadBook = (
      id: string,
      title: string,
      position: number,
      completedAt?: string,
    ): BookDetails => ({
      id,
      type: 'book',
      title,
      status: 'read',
      position,
      ...(completedAt && { completedAt }),
    });

    const halfReadWatchSeries: SeriesDetails<BookDetails> = {
      ...theWatchSeries,
      items: {
        [guardsGuards.id]: createReadBook(
          guardsGuards.id,
          guardsGuards.title,
          0,
          '2026-04-01',
        ),
        [menAtArms.id]: { ...menAtArms, position: 1 },
        [feetOfClay.id]: createReadBook(
          feetOfClay.id,
          feetOfClay.title,
          2,
          '2027-01-15',
        ),
      },
    };
    const colourOfMagic = createReadBook(
      'book-colour',
      'The Colour of Magic',
      0,
      '2025-03-02',
    );
    const lightFantastic = createReadBook(
      'book-light',
      'The Light Fantastic',
      1,
    );
    const rincewind: SeriesDetails<BookDetails> = {
      id: 'series-rincewind',
      type: 'series',
      name: 'Rincewind',
      items: {
        [colourOfMagic.id]: colourOfMagic,
        [lightFantastic.id]: lightFantastic,
      },
    };
    const nation = createReadBook('book-nation', 'Nation', 0, '2026-05-02');

    const renderBooksOverYears = () =>
      renderWithMediaStorage(<Books />, {
        books: [halfReadWatchSeries, rincewind, nation],
        bookSeries: [halfReadWatchSeries, rincewind],
      });

    const getTitles = () =>
      screen
        .getAllByRole('button', { name: /, (unread|read)$/ })
        .map((spine) => spine.getAttribute('aria-label')?.split(',')[0]);

    it('has a tab for this year and each year a book or a whole series was finished', () => {
      renderBooksOverYears();

      expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
        '2027',
        '2026',
      ]);
    });

    describe('when nothing was finished in a year', () => {
      it('has no tab for that year', () => {
        renderWithMediaStorage(<Books />, {
          books: [createReadBook('book-mort', 'Mort', 0, '2025-06-01')],
        });

        expect(
          screen.getAllByRole('tab').map((tab) => tab.textContent),
        ).toEqual(['2027', '2025']);
      });
    });

    describe('when this year is selected', () => {
      it('shows every book in a series that is still being read', () => {
        renderBooksOverYears();

        expect(getTitles()).toEqual([
          'Guards! Guards!',
          'Men at Arms',
          'Feet of Clay',
        ]);
      });
    });

    describe('when an earlier year is selected', () => {
      it('shows the books and whole series finished that year', async () => {
        const user = userEvent.setup({
          advanceTimers: jest.advanceTimersByTime,
        });
        renderBooksOverYears();

        await user.click(screen.getByRole('tab', { name: '2026' }));

        expect(getTitles()).toEqual([
          'The Colour of Magic',
          'The Light Fantastic',
          'Nation',
        ]);
      });
    });

    describe('when a book has no date it was read', () => {
      it('counts it as read in 2026', async () => {
        const user = userEvent.setup({
          advanceTimers: jest.advanceTimersByTime,
        });
        renderWithMediaStorage(<Books />, {
          books: [createReadBook('book-mort', 'Mort', 0)],
        });

        await user.click(screen.getByRole('tab', { name: '2026' }));

        expect(getTitles()).toEqual(['Mort']);
      });
    });
  });
});
