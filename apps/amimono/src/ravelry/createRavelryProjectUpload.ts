import { sortByPosition } from 'shared/drag-and-drop/utils';

import { findFirstGauge, listNeedleSizes } from '../projects/projectGauges';
import { Project } from '../projects/types';
import { RavelryCraft, RavelryPack, RavelryProjectUpload } from './types';

export type RavelryUploadDraft = {
  name: string;
  pattern?: RavelryProjectUpload['pattern'];
  startedOn: string;
  finishedOn: string;
  notes: string;
};

export function createRavelryUploadDraft(project: Project): RavelryUploadDraft {
  return {
    name: project.description,
    pattern: project.pattern,
    startedOn: project.startedOn ?? '',
    finishedOn: project.finishedOn ?? '',
    notes: project.notes ?? '',
  };
}

function createPacks(project: Project): RavelryPack[] {
  return sortByPosition(Object.values(project.yarns ?? {})).flatMap((yarn) =>
    sortByPosition(Object.values(yarn.colourways ?? {})).map((colourway) => ({
      yarnName: yarn.name,
      yarnId: yarn.ravelryId,
      colourway: colourway.name,
      skeins: colourway.skeins,
      dyeLot: colourway.dyeLot,
    })),
  );
}

export function createRavelryProjectUpload(
  project: Project,
  craft: RavelryCraft,
  draft: RavelryUploadDraft,
): RavelryProjectUpload {
  return {
    name: draft.name,
    craft,
    pattern: draft.pattern,
    startedOn: draft.startedOn || undefined,
    finishedOn: draft.finishedOn || undefined,
    gauge: findFirstGauge(project),
    needleSizesMm: listNeedleSizes(project),
    packs: createPacks(project),
    notes: draft.notes || undefined,
  };
}
