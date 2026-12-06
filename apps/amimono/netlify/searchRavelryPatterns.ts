import { RavelryPattern } from '../src/ravelry/types';
import { callRavelry } from './ravelryApi';

const RESULT_COUNT = '10';

type RavelryPatternSearchResponse = {
  patterns: { id: number; name: string; permalink: string }[];
};

export async function searchRavelryPatterns(
  query: string,
): Promise<RavelryPattern[]> {
  const searchParams = new URLSearchParams({
    query,
    page_size: RESULT_COUNT,
  });
  const { patterns } = await callRavelry<RavelryPatternSearchResponse>(
    `/patterns/search.json?${searchParams}`,
    { access: 'read-only' },
  );
  return patterns.map(({ id, name, permalink }) => ({ id, name, permalink }));
}
