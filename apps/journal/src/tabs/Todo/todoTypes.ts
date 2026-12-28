import { getToday } from 'shared/dates';
import { Destination } from 'shared/drag-and-drop/types';
import { CALENDAR_KEY, DAILY_KEY, ONCE_KEY, WEEKLY_KEY } from '../../types';

export const TODO_TYPES = ['毎日', '一度', '毎週', '期日'] as const;
export type TodoType = (typeof TODO_TYPES)[number];

export type ReorderControls = {
  isFirst: boolean;
  isLast: boolean;
  move: (destination: Destination) => void;
};

export const TRAVEL_CATEGORY = '✈️';

export type TypeFieldValues = {
  frequency: string;
  dueDate: string;
  endDate: string;
  repeats: boolean;
};

export const isEndDateValid = (
  category: string,
  dueDate: string,
  endDate: string,
) =>
  endDate === ''
    ? category !== TRAVEL_CATEGORY
    : Temporal.PlainDate.compare(endDate, dueDate) >= 0;

export const LIST_IDS: Record<TodoType, string> = {
  毎日: DAILY_KEY,
  一度: ONCE_KEY,
  毎週: WEEKLY_KEY,
  期日: CALENDAR_KEY,
};

export function createTypeDetails(
  type: TodoType,
  category: string,
  { frequency, dueDate, endDate, repeats }: TypeFieldValues,
) {
  switch (type) {
    case '毎日':
    case '一度':
      return { type, status: 'ready', lastCompleted: getToday() };
    case '毎週': {
      const timesPerWeek = Number.parseInt(frequency);
      return Number.isNaN(timesPerWeek)
        ? undefined
        : { frequency: timesPerWeek, completed: [] };
    }
    case '期日':
      return dueDate && isEndDateValid(category, dueDate, endDate)
        ? {
            dueDate,
            ...(endDate && { endDate }),
            repeats,
            status: 'ready',
            statusUpdateDate: getToday(),
          }
        : undefined;
  }
}
