import {
  RAVELRY_CRAFT_IDS,
  RavelryProjectLookups,
  RavelryProjectUpload,
} from './types';

const INCHES_PER_GAUGE = 4;

function createPatternFields(
  pattern: RavelryProjectUpload['pattern'],
  patternId: number | undefined,
) {
  if (patternId) return { pattern_id: patternId };
  if (pattern?.name) return { personal_pattern_name: pattern.name };
  return {};
}

function createGaugeFields({
  stitches,
  rows,
}: RavelryProjectUpload['gauge'] = {}) {
  if (!stitches && !rows) return {};
  return {
    gauge: stitches,
    row_gauge: rows,
    gauge_divisor: INCHES_PER_GAUGE,
  };
}

export function createRavelryProjectData(
  upload: RavelryProjectUpload,
  { patternId, needleSizeIds, finishedStatusId }: RavelryProjectLookups,
) {
  return {
    name: upload.name,
    craft_id: RAVELRY_CRAFT_IDS[upload.craft],
    ...createPatternFields(upload.pattern, patternId),
    started: upload.startedOn,
    completed: upload.finishedOn,
    project_status_id: finishedStatusId,
    ...createGaugeFields(upload.gauge),
    needle_sizes: needleSizeIds.length ? needleSizeIds : undefined,
    notes: upload.notes,
    packs: upload.packs.map((pack) => ({
      ...(pack.yarnId
        ? { yarn_id: pack.yarnId }
        : { personal_name: pack.yarnName }),
      colorway: pack.colourway,
      dye_lot: pack.dyeLot,
      skeins: String(pack.skeins),
    })),
  };
}
