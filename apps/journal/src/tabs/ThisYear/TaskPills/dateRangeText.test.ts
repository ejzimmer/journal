import { formatDateRange, parseDateRange } from './dateRangeText';

const TODAY = '2026-12-05';

describe('parseDateRange', () => {
  describe('given a single date', () => {
    describe('with a four-digit year', () => {
      it('returns that date with no end date', () => {
        expect(parseDateRange('14/12/2026', TODAY)).toEqual({
          dueDate: '2026-12-14',
          endDate: '',
        });
      });
    });

    describe('with a two-digit year', () => {
      it('reads it as a year in this century', () => {
        expect(parseDateRange('3/1/27', TODAY)).toEqual({
          dueDate: '2027-01-03',
          endDate: '',
        });
      });
    });

    describe('with no year', () => {
      describe('when that day is coming up soon', () => {
        it('uses the coming one', () => {
          expect(parseDateRange('14/12', TODAY)?.dueDate).toBe('2026-12-14');
        });
      });

      describe('when that day was a few days ago', () => {
        it('uses the one just gone', () => {
          expect(parseDateRange('3/12', TODAY)?.dueDate).toBe('2026-12-03');
        });
      });

      describe('when that day is early next year', () => {
        it('uses next year', () => {
          expect(parseDateRange('3/1', TODAY)?.dueDate).toBe('2027-01-03');
        });
      });

      describe('when that day is closer in last year than in this one', () => {
        it('uses last year', () => {
          expect(parseDateRange('28/12', '2027-01-04')?.dueDate).toBe(
            '2026-12-28',
          );
        });
      });

      describe('when that day only exists in a leap year', () => {
        it('uses the nearest leap year', () => {
          expect(parseDateRange('29/2', '2027-12-05')?.dueDate).toBe(
            '2028-02-29',
          );
        });
      });
    });

    describe('that does not exist', () => {
      it('returns nothing', () => {
        expect(parseDateRange('31/11/2026', TODAY)).toBeUndefined();
      });
    });
  });

  describe('given two dates separated by a dash', () => {
    it('returns them as the start and end of the range', () => {
      expect(parseDateRange('5/12 - 12/12', TODAY)).toEqual({
        dueDate: '2026-12-05',
        endDate: '2026-12-12',
      });
    });

    it('accepts an en dash with no spaces', () => {
      expect(parseDateRange('5/12–12/12', TODAY)?.endDate).toBe('2026-12-12');
    });

    describe('when the end date has no year and its day falls before the start day', () => {
      it('puts the end date in the year after the start', () => {
        expect(parseDateRange('28/12 - 3/1', TODAY)).toEqual({
          dueDate: '2026-12-28',
          endDate: '2027-01-03',
        });
      });
    });

    describe('when the end date is before the start date', () => {
      it('returns nothing', () => {
        expect(parseDateRange('12/12/2026 - 5/12/2026', TODAY)).toBeUndefined();
      });
    });
  });

  describe('given text that is not a date', () => {
    it.each(['', 'next week', '12-12-2026', '1/1 - 2/1 - 3/1'])(
      'returns nothing for "%s"',
      (text) => {
        expect(parseDateRange(text, TODAY)).toBeUndefined();
      },
    );
  });
});

describe('formatDateRange', () => {
  describe('given a date near today', () => {
    it.each([
      ['2027-01-03', '03/01'],
      ['2026-11-30', '30/11'],
    ])('leaves out the year of %s', (dueDate, text) => {
      expect(formatDateRange({ dueDate, endDate: '' }, TODAY)).toBe(text);
    });
  });

  describe('given a date more than six months from today', () => {
    it('includes the year', () => {
      expect(
        formatDateRange({ dueDate: '2026-01-30', endDate: '' }, TODAY),
      ).toBe('30/01/2026');
    });
  });

  describe('given a range', () => {
    describe('near today', () => {
      it('joins the dates with a dash', () => {
        expect(
          formatDateRange(
            { dueDate: '2026-12-28', endDate: '2027-01-03' },
            TODAY,
          ),
        ).toBe('28/12 - 03/01');
      });
    });

    describe('whose end date needs its year', () => {
      it('includes the year in both dates', () => {
        expect(
          formatDateRange(
            { dueDate: '2026-12-28', endDate: '2028-01-03' },
            TODAY,
          ),
        ).toBe('28/12/2026 - 03/01/2028');
      });
    });

    describe('whose start date needs its year', () => {
      it('includes the year in both dates', () => {
        expect(
          formatDateRange(
            { dueDate: '2026-01-28', endDate: '2026-02-03' },
            TODAY,
          ),
        ).toBe('28/01/2026 - 03/02/2026');
      });
    });
  });

  describe('given no due date', () => {
    it('returns empty text', () => {
      expect(formatDateRange({ dueDate: '', endDate: '' }, TODAY)).toBe('');
    });
  });
});
