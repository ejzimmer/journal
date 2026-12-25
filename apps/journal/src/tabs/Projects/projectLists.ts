import { ProjectStatus } from '../../types';

export type ListOption = {
  key: ProjectStatus;
  label: string;
  cardWidthRows: [number[], number[]];
};

export type ListPlace = 'start' | 'end';

// Picked so no gap between cards lines up with one in the other row, with
// or without the current list's start and end slots (flex-grow 3).
export const PROJECT_LISTS: ListOption[] = [
  {
    key: 'in_progress',
    label: 'Doing',
    cardWidthRows: [
      [7, 5],
      [5, 7],
    ],
  },
  {
    key: 'ready',
    label: 'Future',
    cardWidthRows: [
      [4, 4, 6],
      [5, 4, 5],
    ],
  },
  {
    key: 'done',
    label: 'Done',
    cardWidthRows: [
      [7, 7, 5],
      [5, 7, 7],
    ],
  },
];
