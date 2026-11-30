import { render, screen } from '@testing-library/react';
import { WeeklyCalorieTracker } from './WeeklyCalorieTracker';
import { Balance } from '../utils';

const firstDay = Temporal.PlainDate.from('2026-01-01');
const mockDays: Balance[] = Array.from({ length: 18 }).map((_, index) => {
  const thisDay = firstDay.add({ days: index });
  return {
    id: thisDay.toString(),
    day: thisDay.day,
    month: 'Jan',
    monthNumber: thisDay.month,
    year: thisDay.year,
    dayOfWeek: thisDay.dayOfWeek,
    balance: 20000,
  };
});

describe('WeeklyCalorieTracker', () => {
<<<<<<< HEAD
  it('shows one bar when today completes the first week', () => {
    render(<WeeklyCalorieTracker days={mockDays.slice(0, 7)} />);
=======
  describe('when the days make up exactly one week', () => {
    it('shows one bar', () => {
      render(<WeeklyCalorieTracker days={mockDays.slice(0, 7)} />);
>>>>>>> origin/main

      const bars = screen.getAllByText(/^\d+ Jan: /);
      expect(bars).toHaveLength(1);
    });
  });

  it('shows a bar for every week, including the current, incomplete week', () => {
    render(<WeeklyCalorieTracker days={mockDays} />);

    const bars = screen.getAllByText(/^\d+ Jan: /);
    expect(bars).toHaveLength(3);
  });

  describe('bar colours', () => {
    const renderWeeks = (balances: number[]) => {
      const days = mockDays.map((day, index) => ({
        ...day,
        balance: balances[Math.floor(index / 7)],
      }));
      render(<WeeklyCalorieTracker days={days} />);
      return balances.map((balance, index) =>
        screen.getByRole('img', {
          name: `${Math.min(index * 7 + 7, 18)} Jan: ${balance.toLocaleString()}`,
        }),
      );
    };

    describe('when a week is over 20,000', () => {
      it('shows it as orange', () => {
        const [over] = renderWeeks([20001, 15000, 19000]);
        expect(over).toHaveClass('week-over');
      });
    });

    describe('when a week is the lowest week', () => {
      it('shows it as blue', () => {
        const [, lowest] = renderWeeks([17000, 15000, 19000]);
        expect(lowest).toHaveClass('week-min');
      });

      describe('and it is over 20,000', () => {
        it('shows it as blue', () => {
          const [lowest] = renderWeeks([20500, 21000, 22000]);
          expect(lowest).toHaveClass('week-min');
        });
      });

      describe('and another week ties it', () => {
        it('shows both as blue', () => {
          const [first, , second] = renderWeeks([15000, 18000, 15000]);
          expect(first).toHaveClass('week-min');
          expect(second).toHaveClass('week-min');
        });
      });
    });

    describe('when a week is within 1,000 of the lowest week', () => {
      it('shows it as the darkest green', () => {
        const [, nearLowest] = renderWeeks([15000, 15999, 19000]);
        expect(nearLowest).toHaveClass('week-lowest');
      });
    });

    describe('when a week is between 19,000 and 20,000', () => {
      it('shows it as the lightest green', () => {
        const [bottom, top] = renderWeeks([19000, 20000, 15000]);
        [bottom, top].forEach((week) => {
          expect(week).toHaveClass('week', { exact: true });
        });
      });
    });

    describe('when a week is between the lowest week and 19,000', () => {
      it('shades it between the darkest and lightest greens', () => {
        const [, between] = renderWeeks([15000, 17000, 19000]);
        expect(between).toHaveClass('week-between');
      });
    });
  });

  describe('when the bars are wider than the screen', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('scrolls to the latest week', () => {
      jest
        .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
        .mockReturnValue(1200);
      const setScrollLeft = jest.spyOn(
        HTMLElement.prototype,
        'scrollLeft',
        'set',
      );

      render(<WeeklyCalorieTracker days={mockDays} />);

      expect(setScrollLeft).toHaveBeenCalledWith(1200);
    });
  });
});
