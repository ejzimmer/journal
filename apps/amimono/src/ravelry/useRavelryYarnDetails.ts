import { useEffect, useState } from 'react';

import { fetchRavelryYarnDetails } from './fetchRavelryYarnDetails';
import { RavelryColourway, RavelryYarnDetails } from './types';

type FetchedYarnDetails = RavelryYarnDetails & {
  yarnId: number;
};

type KnownYarnDetails = {
  permalink?: string;
  colourways: RavelryColourway[];
};

const NO_YARN_DETAILS: KnownYarnDetails = { colourways: [] };

export function useRavelryYarnDetails(
  yarnId: number | undefined,
): KnownYarnDetails {
  const [fetched, setFetched] = useState<FetchedYarnDetails>();

  useEffect(() => {
    if (!yarnId) return;

    const controller = new AbortController();
    fetchRavelryYarnDetails(yarnId, controller.signal)
      .then((yarnDetails) => setFetched({ yarnId, ...yarnDetails }))
      .catch(() => {
        if (!controller.signal.aborted) setFetched(undefined);
      });

    return () => controller.abort();
  }, [yarnId]);

  return yarnId && fetched?.yarnId === yarnId ? fetched : NO_YARN_DETAILS;
}
