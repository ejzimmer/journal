import { calculateTripProgress } from './calculateTripProgress';

describe('calculateTripProgress', () => {
  // 2026-10-28 is a Wednesday
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-28T12:00:00'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('when the trip is under way', () => {
    it('is the share of its days up to and including today', () => {
      expect(calculateTripProgress('2026-10-26', '2026-10-30')).toBe(0.6);
    });
  });
});
