import {
  getWeekLowestShare,
  getWeekShade,
  setupDays,
  STARTING_BALANCE,
} from './utils';
import { DayData } from '../../types';

describe('setupDays', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-10'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("carries the previous day's balance forward over a day with no recorded data", () => {
    const dayData: Record<string, DayData> = {
      '2026-01-01': { id: '2026-01-01', consumed: 2000, expended: 2000 },
      '2026-01-02': { id: '2026-01-02', consumed: 1800, expended: 2200 },
      '2026-01-04': { id: '2026-01-04', consumed: 2000, expended: 1800 },
    };

    const days = setupDays(dayData);

    expect(days[0].balance).toBe(STARTING_BALANCE);
    expect(days[1].balance).toBe(STARTING_BALANCE - 400);

    expect(days[2].diff).toBeUndefined();
    expect(days[2].balance).toBe(STARTING_BALANCE - 400);

    expect(days[3].balance).toBe(STARTING_BALANCE - 400 + 200);
  });
});

describe('getWeekShade', () => {
  describe('when the week is the lowest week', () => {
    it('is the lowest shade', () => {
      expect(getWeekShade({ balance: 15000, lowestBalance: 15000 })).toBe(
        'lowest',
      );
    });

    describe('and it is over 20,000', () => {
      it('is the lowest shade', () => {
        expect(getWeekShade({ balance: 20500, lowestBalance: 20500 })).toBe(
          'lowest',
        );
      });
    });
  });

  describe('when the week is over 20,000', () => {
    it('is the over shade', () => {
      expect(getWeekShade({ balance: 20001, lowestBalance: 15000 })).toBe(
        'over',
      );
    });
  });

  describe('when the week is within 1,000 of the lowest week', () => {
    it('is the near-lowest shade', () => {
      expect(getWeekShade({ balance: 15999, lowestBalance: 15000 })).toBe(
        'near-lowest',
      );
    });
  });

  describe('when the week is between 19,000 and 20,000', () => {
    it.each([19000, 20000])('is the lightest shade at %i', (balance) => {
      expect(getWeekShade({ balance, lowestBalance: 15000 })).toBe('lightest');
    });
  });

  describe('when the week is between the lowest week and 19,000', () => {
    it('is the between shade', () => {
      expect(getWeekShade({ balance: 17000, lowestBalance: 15000 })).toBe(
        'between',
      );
    });
  });
});

describe('getWeekLowestShare', () => {
  describe('when the lowest week is 15,000', () => {
    const lowestBalance = 15000;

    it('gives a week halfway to 19,000 half the lowest shade', () => {
      expect(getWeekLowestShare({ balance: 17000, lowestBalance })).toBe(0.5);
    });

    it('gives weeks in the same thousand the same share', () => {
      expect(getWeekLowestShare({ balance: 17453, lowestBalance })).toBe(
        getWeekLowestShare({ balance: 17999, lowestBalance }),
      );
    });

    it('gives a week in a higher thousand a smaller share', () => {
      expect(getWeekLowestShare({ balance: 18076, lowestBalance })).toBe(0.25);
    });
  });
});
