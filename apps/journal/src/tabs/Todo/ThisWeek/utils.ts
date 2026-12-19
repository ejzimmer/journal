import { getDaysSince } from 'shared/dates';
import { WeeklyTask } from '../../../types';
import { DAYS_A_DONE_COUNTS } from '../../Today/useWeeklyReset';

const dateFormatter = Intl.DateTimeFormat('en-AU', {
  weekday: 'short',
  day: 'numeric',
});
const suffixes = ['th', 'st', 'nd', 'rd'];

export const formatWeekday = (date: string) => {
  const formatted = dateFormatter.format(Temporal.PlainDate.from(date));
  const secondLastDigit = formatted.at(-2);
  const lastDigit = formatted.at(-1);
  const suffixIndex = lastDigit ? Number.parseInt(lastDigit) : -1;

  if (secondLastDigit === '1') {
    return `${formatted}th`;
  }

  return `${formatted}${suffixes[suffixIndex] ?? 'th'}`;
};

export const compareLastCompleted = (a: WeeklyTask, b: WeeklyTask) => {
  const aLast = a.completed?.at(-1);
  const bLast = b.completed?.at(-1);

  if (!aLast) return bLast ? -1 : 0;
  if (!bLast) return 1;

  return Temporal.PlainDate.compare(aLast, bLast);
};

const countRemainingDones = (task: WeeklyTask) =>
  task.frequency - (task.completed?.length ?? 0);

export const compareWeeklyPriority = (a: WeeklyTask, b: WeeklyTask) =>
  countRemainingDones(b) - countRemainingDones(a) || compareLastCompleted(a, b);

const isStillCountedTomorrow = (date: string) =>
  getDaysSince(date) + 1 < DAYS_A_DONE_COUNTS;

export const isTaskDue = (completed: string[] = [], frequency: number) =>
  completed.filter(isStillCountedTomorrow).length < frequency;

export const removeMostRecentlyDone = (completed: string[]) => {
  const mostRecent = getMostRecentlyDone(completed);
  const index = completed.findIndex((date) => date === mostRecent);
  return completed.filter((_, i) => i !== index);
};

export const getMostRecentlyDone = (completed: string[] = []) =>
  completed.reduce<string | undefined>(
    (latest, date) =>
      latest === undefined || Temporal.PlainDate.compare(date, latest) > 0
        ? date
        : latest,
    undefined,
  );

export const isWeeklyTaskDue = (task: WeeklyTask) =>
  isTaskDue(task.completed, task.frequency);

export const isRestingToday = (task: WeeklyTask) => {
  const lastDone = getMostRecentlyDone(task.completed);
  return (
    task.needsRestDay === true &&
    lastDone !== undefined &&
    getDaysSince(lastDone) === 1
  );
};
