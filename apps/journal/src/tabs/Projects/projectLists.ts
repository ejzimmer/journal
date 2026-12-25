import { ProjectStatus } from '../../types';

export type ListOption = {
  key: ProjectStatus;
  label: string;
};

export type ListPlace = 'start' | 'end';

export const PROJECT_LISTS: ListOption[] = [
  { key: 'in_progress', label: 'Doing' },
  { key: 'ready', label: 'Future' },
  { key: 'done', label: 'Done' },
];
