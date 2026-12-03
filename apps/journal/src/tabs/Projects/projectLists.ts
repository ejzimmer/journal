import { ProjectListOption } from 'shared/projects/types';

export type MovableStatus = 'in_progress' | 'ready';

export const PROJECT_LIST_OPTIONS: {
  [Status in MovableStatus]: ProjectListOption<Status>;
} = {
  in_progress: { key: 'in_progress', label: 'Doing' },
  ready: { key: 'ready', label: 'Future' },
};
