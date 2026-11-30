import { getDueDateUrgency } from './getDueDateUrgency';

describe('getDueDateUrgency', () => {
  // 2026-10-28 is a Wednesday
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-28T12:00:00'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe.each([
    ['in the past', '2026-10-27', 'overdue'],
    ['today', '2026-10-28', 'due-today'],
    ['later this week', '2026-11-01', 'this-week'],
    ['next week', '2026-11-02', 'later'],
  ])('when the date is %s', (_, dueDate, urgency) => {
    it(`is ${urgency}`, () => {
      expect(getDueDateUrgency(dueDate)).toBe(urgency);
    });
  });
});
