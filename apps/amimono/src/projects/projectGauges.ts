import { sortByPosition } from 'shared/drag-and-drop/utils';

import { Project } from './types';

function getProjectGauges({ yarns }: Pick<Project, 'yarns'>) {
  return sortByPosition(Object.values(yarns ?? {})).flatMap((yarn) =>
    sortByPosition(Object.values(yarn.gauges ?? {})),
  );
}

export function findFirstGauge(project: Pick<Project, 'yarns'>) {
  return getProjectGauges(project).at(0);
}

export function getNeedleSizes(project: Pick<Project, 'yarns'>) {
  const needleSizes = getProjectGauges(project)
    .map(({ needleMm }) => needleMm)
    .filter((needleMm) => needleMm !== undefined);
  return [...new Set(needleSizes)];
}
