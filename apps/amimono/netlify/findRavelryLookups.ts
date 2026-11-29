import { findRavelryPatternSlug } from '../src/projects/parseRavelryName';
import {
  RavelryProjectLookups,
  RavelryProjectUpload,
} from '../src/ravelry/types';
import { callRavelry } from './ravelryApi';
import { searchRavelryPatterns } from './searchRavelryPatterns';

type NeedleSizesResponse = {
  needle_sizes: { id: number; metric: number | string }[];
};

type ProjectStatusesResponse = {
  project_statuses: { id: number; permalink: string }[];
};

async function findPatternId(pattern: RavelryProjectUpload['pattern']) {
  if (pattern?.ravelryId) return pattern.ravelryId;

  const slug = pattern?.url && findRavelryPatternSlug(pattern.url);
  if (!slug) return undefined;

  const patterns = await searchRavelryPatterns(slug.replaceAll('-', ' '));
  return patterns.find(({ permalink }) => permalink === slug)?.id;
}

async function findNeedleSizeId({ craft, gauge }: RavelryProjectUpload) {
  if (!gauge?.needleMm) return undefined;

  const { needle_sizes } = await callRavelry<NeedleSizesResponse>(
    `/needles/sizes.json?craft=${craft}`,
  );
  return needle_sizes.find(({ metric }) => Number(metric) === gauge.needleMm)
    ?.id;
}

async function findFinishedStatusId() {
  const { project_statuses } = await callRavelry<ProjectStatusesResponse>(
    '/projects/project_statuses.json',
    { method: 'POST' },
  );
  return project_statuses.find(({ permalink }) => permalink === 'finished')?.id;
}

export async function findRavelryLookups(
  upload: RavelryProjectUpload,
): Promise<RavelryProjectLookups> {
  const [patternId, needleSizeId, finishedStatusId] = await Promise.all([
    findPatternId(upload.pattern),
    findNeedleSizeId(upload),
    findFinishedStatusId(),
  ]);
  return { patternId, needleSizeId, finishedStatusId };
}
