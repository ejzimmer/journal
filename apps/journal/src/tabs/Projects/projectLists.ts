import { ProjectStatus } from '../../types';

export type ListOption = {
  key: ProjectStatus;
  label: string;
  cardsPerRow: [number, number];
};

export type ListPlace = 'start' | 'end';

export const PROJECT_LISTS: ListOption[] = [
  { key: 'in_progress', label: 'Doing', cardsPerRow: [2, 1] },
  { key: 'ready', label: 'Future', cardsPerRow: [3, 1] },
  { key: 'done', label: 'Done', cardsPerRow: [3, 1] },
];
