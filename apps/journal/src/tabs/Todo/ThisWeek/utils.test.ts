import { getDateDaysAgo } from 'shared/dates';
import { isTaskDue } from './utils';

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
