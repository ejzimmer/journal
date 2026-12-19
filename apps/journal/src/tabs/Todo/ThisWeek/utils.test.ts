import { getDateDaysAgo } from 'shared/dates';
import { WEEKLY_KEY, WeeklyTask } from '../../../types';
import { isRestingToday, isTaskDue, removeMostRecentlyDone } from './utils';

const getDatesDaysAgo = (...daysAgo: number[]) => daysAgo.map(getDateDaysAgo);

describe('isTaskDue', () => {
  describe('when the task has never been done', () => {
    it('is due', () => {
      expect(isTaskDue(undefined, 2)).toBe(true);
    });
  });

  describe('when the task needs doing once a week', () => {
    describe('and it was done 5 days ago', () => {
      it('is not due', () => {
        expect(isTaskDue(getDatesDaysAgo(5), 1)).toBe(false);
      });
    });

    describe('and its only done is 6 days old, so stops counting tomorrow', () => {
      it('is due', () => {
        expect(isTaskDue(getDatesDaysAgo(6), 1)).toBe(true);
      });
    });

    describe('and it was done 6 and 5 days ago', () => {
      it('is not due', () => {
        expect(isTaskDue(getDatesDaysAgo(6, 5), 1)).toBe(false);
      });
    });
  });

  describe('when the task needs doing 3 times a week', () => {
    describe('and it has been done 3 times in the last 6 days', () => {
      it('is not due', () => {
        expect(isTaskDue(getDatesDaysAgo(5, 3, 0), 3)).toBe(false);
      });
    });

    describe('and one of its 3 dones stops counting tomorrow', () => {
      it('is due', () => {
        expect(isTaskDue(getDatesDaysAgo(6, 5, 4), 3)).toBe(true);
      });
    });

    describe('and it has been done fewer than 3 times', () => {
      it('is due, even if it was done today', () => {
        expect(isTaskDue(getDatesDaysAgo(1, 0), 3)).toBe(true);
      });
    });
  });
});

describe('isRestingToday', () => {
  const createTask = (
    needsRestDay: boolean,
    ...daysAgoDone: number[]
  ): WeeklyTask => ({
    id: 'run',
    description: 'Go for a run',
    category: '🏃‍♀️',
    parentId: WEEKLY_KEY,
    position: 0,
    frequency: 3,
    completed: getDatesDaysAgo(...daysAgoDone),
    needsRestDay,
  });

  describe('when the task needs a rest day', () => {
    describe('and it was last done yesterday', () => {
      it('is resting, even when its dones are stored out of order', () => {
        expect(isRestingToday(createTask(true, 1, 4))).toBe(true);
      });
    });

    describe.each([
      ['today', [1, 0]],
      ['2 days ago', [2]],
      ['never', []],
    ])('and it was last done %s', (_, daysAgoDone) => {
      it('is not resting', () => {
        expect(isRestingToday(createTask(true, ...daysAgoDone))).toBe(false);
      });
    });
  });

  describe('when the task does not need a rest day', () => {
    describe('and it was last done yesterday', () => {
      it('is not resting', () => {
        expect(isRestingToday(createTask(false, 1))).toBe(false);
      });
    });
  });
});

describe('removeMostRecentlyDone', () => {
  describe('when the same date was done twice', () => {
    it('removes only one of them', () => {
      expect(
        removeMostRecentlyDone(['2026-12-15', '2026-12-17', '2026-12-17']),
      ).toEqual(['2026-12-15', '2026-12-17']);
    });
  });

  describe('when an older date was added after a newer one', () => {
    it('removes the newer date', () => {
      expect(removeMostRecentlyDone(['2026-12-17', '2026-12-15'])).toEqual([
        '2026-12-15',
      ]);
    });
  });
});
