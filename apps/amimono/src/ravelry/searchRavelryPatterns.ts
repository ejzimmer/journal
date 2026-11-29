import { RAVELRY_PATTERN_SEARCH_PATH, RavelryPattern } from './types';

export async function searchRavelryPatterns(
  query: string,
  signal: AbortSignal,
): Promise<RavelryPattern[]> {
  const response = await fetch(
    `${RAVELRY_PATTERN_SEARCH_PATH}?${new URLSearchParams({ query })}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Ravelry pattern search failed with ${response.status}`);
  }
  const { patterns } = (await response.json()) as {
    patterns: RavelryPattern[];
  };
  return patterns;
}
