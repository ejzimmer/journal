import { getPlannedDateUrgency } from './getPlannedDateUrgency';

describe('getPlannedDateUrgency', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 9, 2, 10, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe.each([
    ['within a week', '2026-10-09', 'very-soon'],
    ['within three weeks', '2026-10-23', 'soon'],
    ['more than three weeks away', '2026-10-24', 'later'],
  ])('when the date is %s', (_, date, urgency) => {
    it(`is ${urgency}`, () => {
      expect(getPlannedDateUrgency(date)).toBe(urgency);
    });
  });
});
