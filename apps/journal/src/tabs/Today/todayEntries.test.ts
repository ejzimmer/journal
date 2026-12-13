import { getDateDaysAgo, getDateDaysAhead, getToday } from 'shared/dates';
import {
  CALENDAR_KEY,
  CalendarTask,
  DAILY_KEY,
  DailyTask,
  WEEKLY_KEY,
  WeeklyTask,
} from '../../types';
import { findEntriesForToday } from './todayEntries';

const createDailyTask = (id: string, type: DailyTask['type']): DailyTask => ({
  id,
  description: id,
  category: '🧹',
  parentId: DAILY_KEY,
  position: 0,
  type,
  status: 'ready',
  lastCompleted: getToday(),
});

const createWeeklyTask = (id: string, daysAgoDone: number[]): WeeklyTask => ({
  id,
  description: id,
  category: '🧹',
  parentId: WEEKLY_KEY,
  position: 0,
  frequency: 3,
  completed: daysAgoDone.map(getDateDaysAgo),
});

const createCalendarTask = (
  id: string,
  dueInDays: number,
  status: CalendarTask['status'],
): CalendarTask => ({
  id,
  description: id,
  category: '🧹',
  parentId: CALENDAR_KEY,
  position: 0,
  dueDate: getDateDaysAhead(dueInDays),
  status,
  statusUpdateDate: getToday(),
});

const findIds = (...args: Parameters<typeof findEntriesForToday>) =>
  findEntriesForToday(...args).map((entry) => entry.id);

describe('finding the tasks for today', () => {
  describe('in the daily list', () => {
    it('takes every 毎日 task', () => {
      expect(
        findIds({
          daily: {
            vitamins: createDailyTask('vitamins', '毎日'),
            duolingo: createDailyTask('duolingo', '毎日'),
          },
        }),
      ).toEqual(['vitamins', 'duolingo']);
    });
  });

  describe('in the weekly list', () => {
    it('takes the tasks that would fall short of their target tomorrow', () => {
      expect(
        findIds({
          weekly: {
            run: createWeeklyTask('run', [6, 3, 1]),
            piano: createWeeklyTask('piano', [5, 3, 1]),
            yoga: createWeeklyTask('yoga', []),
          },
        }),
      ).toEqual(['run', 'yoga']);
    });

    describe('when a task that needs a rest day was done yesterday', () => {
      it('leaves it out, even though it would fall short of its target', () => {
        expect(
          findIds({
            weekly: {
              run: { ...createWeeklyTask('run', [1]), needsRestDay: true },
              yoga: createWeeklyTask('yoga', [1]),
            },
          }),
        ).toEqual(['yoga']);
      });
    });
  });

  describe('in the due date list', () => {
    it.each([
      ['ready and overdue', -2, 'ready' as const],
      ['ready, with a later due date', 10, 'ready' as const],
    ])('takes a task that is %s', (_, dueInDays, status) => {
      expect(
        findIds({
          calendar: { task: createCalendarTask('task', dueInDays, status) },
        }),
      ).toEqual(['task']);
    });

    describe('with no status', () => {
      const createUnstartedTask = (dueInDays: number, endInDays?: number) => {
        const { status, ...task } = createCalendarTask(
          'task',
          dueInDays,
          'ready',
        );
        return {
          ...task,
          ...(endInDays !== undefined && {
            endDate: getDateDaysAhead(endInDays),
          }),
        } as CalendarTask;
      };

      it.each([
        ['overdue', -2, undefined],
        ['due today', 0, undefined],
        ['partway through its date range', -2, 3],
      ])('takes a task that is %s', (_, dueInDays, endInDays) => {
        expect(
          findIds({
            calendar: { task: createUnstartedTask(dueInDays, endInDays) },
          }),
        ).toEqual(['task']);
      });

      it('leaves out a task that starts later', () => {
        expect(
          findIds({ calendar: { task: createUnstartedTask(3, 5) } }),
        ).toEqual([]);
      });
    });

    it.each([
      ['finished', 0, 'finished' as const],
      ['paused and overdue', -2, 'paused' as const],
      ['paused, with a later due date', 10, 'paused' as const],
    ])('leaves out a task that is %s', (_, dueInDays, status) => {
      expect(
        findIds({
          calendar: { task: createCalendarTask('task', dueInDays, status) },
        }),
      ).toEqual([]);
    });
  });

  describe('home-only tasks', () => {
    const createTrip = (startInDays: number, endInDays: number) => ({
      ...createCalendarTask('trip', startInDays, 'ready'),
      category: '✈️',
      endDate: getDateDaysAhead(endInDays),
    });
    const lists = {
      daily: {
        vitamins: createDailyTask('vitamins', '毎日'),
        kitchen: { ...createDailyTask('kitchen', '毎日'), staysHome: true },
      },
      weekly: {
        yoga: createWeeklyTask('yoga', []),
        sewing: { ...createWeeklyTask('sewing', []), staysHome: true },
      },
    };

    describe('while a trip is under way', () => {
      it('leaves them out', () => {
        expect(
          findIds({ ...lists, calendar: { trip: createTrip(-1, 2) } }),
        ).toEqual(['vitamins', 'yoga', 'trip']);
      });
    });

    describe('on the last day of a trip', () => {
      it('leaves them out', () => {
        expect(
          findIds({ ...lists, calendar: { trip: createTrip(-3, 0) } }),
        ).toEqual(['vitamins', 'yoga', 'trip']);
      });
    });

    describe('once a trip has ended', () => {
      it('takes them again', () => {
        expect(
          findIds({ ...lists, calendar: { trip: createTrip(-5, -1) } }),
        ).toEqual(['vitamins', 'kitchen', 'yoga', 'sewing', 'trip']);
      });
    });

    describe('before a trip starts', () => {
      it('takes them', () => {
        expect(
          findIds({ ...lists, calendar: { trip: createTrip(1, 4) } }),
        ).toEqual(['vitamins', 'kitchen', 'yoga', 'sewing', 'trip']);
      });
    });
  });

  describe('across all the lists', () => {
    it('records which list each task came from', () => {
      expect(
        findEntriesForToday({
          daily: { vitamins: createDailyTask('vitamins', '毎日') },
          weekly: { yoga: createWeeklyTask('yoga', []) },
          calendar: { tax: createCalendarTask('tax', 0, 'ready') },
        }),
      ).toEqual([
        { id: 'vitamins', listId: DAILY_KEY },
        { id: 'yoga', listId: WEEKLY_KEY },
        { id: 'tax', listId: CALENDAR_KEY },
      ]);
    });
  });
});
