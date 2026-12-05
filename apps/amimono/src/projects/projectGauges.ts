import { sortByPosition } from 'shared/drag-and-drop/utils';

import { Project } from './types';

function listProjectGauges({ yarns }: Pick<Project, 'yarns'>) {
  return sortByPosition(Object.values(yarns ?? {})).flatMap((yarn) =>
    sortByPosition(Object.values(yarn.gauges ?? {})),
  );
}

export function findFirstGauge(project: Pick<Project, 'yarns'>) {
  return listProjectGauges(project).at(0);
}

export function listNeedleSizes(project: Pick<Project, 'yarns'>) {
  const needleSizes = listProjectGauges(project)
    .map(({ needleMm }) => needleMm)
    .filter((needleMm) => needleMm !== undefined);
  return [...new Set(needleSizes)];
}
