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
  describe('when the days make up exactly one week', () => {
    it('shows one bar', () => {
      render(<WeeklyCalorieTracker days={mockDays.slice(0, 7)} />);

      const bars = screen.getAllByText(/^\d+ Jan: /);
      expect(bars).toHaveLength(1);
    });
  });

  it('shows a bar for every week, including the current, incomplete week', () => {
    render(<WeeklyCalorieTracker days={mockDays} />);

    const bars = screen.getAllByText(/^\d+ Jan: /);
    expect(bars).toHaveLength(3);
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
