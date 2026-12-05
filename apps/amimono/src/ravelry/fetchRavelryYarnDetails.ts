import { RAVELRY_YARN_PATH, RavelryYarnDetails } from './types';

export async function fetchRavelryYarnDetails(
  yarnId: number,
  signal: AbortSignal,
): Promise<RavelryYarnDetails> {
  const response = await fetch(
    `${RAVELRY_YARN_PATH}?${new URLSearchParams({ id: String(yarnId) })}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Ravelry yarn lookup failed with ${response.status}`);
  }
  return (await response.json()) as RavelryYarnDetails;
}
