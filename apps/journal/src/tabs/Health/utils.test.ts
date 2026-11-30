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
    it('shades it as the lowest', () => {
      expect(getWeekShade({ balance: 15000, lowestBalance: 15000 })).toBe(
        'lowest',
      );
    });

    describe('and it is over 20,000', () => {
      it('shades it as the lowest', () => {
        expect(getWeekShade({ balance: 20500, lowestBalance: 20500 })).toBe(
          'lowest',
        );
      });
    });
  });

  describe('when the week is over 20,000', () => {
    it('shades it as over', () => {
      expect(getWeekShade({ balance: 20001, lowestBalance: 15000 })).toBe(
        'over',
      );
    });
  });

  describe('when the week is within 1,000 of the lowest week', () => {
    it('shades it as near the lowest', () => {
      expect(getWeekShade({ balance: 15999, lowestBalance: 15000 })).toBe(
        'near-lowest',
      );
    });
  });

  describe('when the week is between 19,000 and 20,000', () => {
    it.each([19000, 20000])('shades %i as near the limit', (balance) => {
      expect(getWeekShade({ balance, lowestBalance: 15000 })).toBe(
        'near-limit',
      );
    });
  });

  describe('when the week is between the lowest week and 19,000', () => {
    it('shades it in between', () => {
      expect(getWeekShade({ balance: 17000, lowestBalance: 15000 })).toBe(
        'between',
      );
    });
  });
});

describe('getWeekLowestShare', () => {
  describe('for a week between the lowest week and 19,000', () => {
    it('puts a week halfway between them at half', () => {
      expect(getWeekLowestShare({ balance: 17000, lowestBalance: 15000 })).toBe(
        0.5,
      );
    });

    it('gives weeks in the same thousand the same share', () => {
      expect(getWeekLowestShare({ balance: 17453, lowestBalance: 15000 })).toBe(
        getWeekLowestShare({ balance: 17999, lowestBalance: 15000 }),
      );
    });

    it('gives a week in a lower thousand a larger share', () => {
      expect(
        getWeekLowestShare({ balance: 17999, lowestBalance: 15000 }),
      ).toBeGreaterThan(
        getWeekLowestShare({ balance: 18076, lowestBalance: 15000 }),
      );
    });
  });
});
