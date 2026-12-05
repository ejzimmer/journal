import { decode } from 'html-entities';
import { RavelryPattern } from '../src/ravelry/types';
import { createRavelryAuthHeader } from './ravelryCredentials';

const RAVELRY_PATTERN_SEARCH_URL =
  'https://api.ravelry.com/patterns/search.json';
const RESULT_COUNT = '10';

type RavelryPatternSearchResponse = {
  patterns: { id: number; name: string; permalink: string }[];
};

export async function searchRavelryPatterns(
  query: string,
): Promise<RavelryPattern[]> {
  const searchUrl = new URL(RAVELRY_PATTERN_SEARCH_URL);
  searchUrl.searchParams.set('query', query);
  searchUrl.searchParams.set('page_size', RESULT_COUNT);

  const response = await fetch(searchUrl, {
    headers: createRavelryAuthHeader(),
  });
  if (!response.ok) {
    throw new Error(`Ravelry pattern search failed with ${response.status}`);
  }

  const { patterns } = (await response.json()) as RavelryPatternSearchResponse;
  return patterns.map(({ id, name, permalink }) => ({
    id,
    name: decode(name),
    permalink,
  }));
}
