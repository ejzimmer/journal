import { Project } from '../projects/types';

export function hasProjectDetails({ pattern, yarns }: Project) {
  return Boolean(
    pattern?.name || pattern?.url || Object.keys(yarns ?? {}).length,
  );
}
