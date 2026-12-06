import { RavelryYarn } from '../../src/ravelry/types';
import { callRavelry, createRavelryErrorResponse } from '../ravelryApi';

const RESULT_COUNT = '10';

type RavelrySearchResponse = {
  yarns: { id: number; name: string; yarn_company_name?: string }[];
};

export default async function searchRavelryYarns(
  request: Request,
): Promise<Response> {
  const query = new URL(request.url).searchParams.get('query')?.trim();
  if (!query) return Response.json({ yarns: [] });

  const searchParams = new URLSearchParams({
    query,
    page_size: RESULT_COUNT,
  });
  let yarns: RavelrySearchResponse['yarns'];
  try {
    ({ yarns } = await callRavelry<RavelrySearchResponse>(
      `/yarns/search.json?${searchParams}`,
      { access: 'read-only' },
    ));
  } catch (error) {
    return createRavelryErrorResponse(error);
  }

  const results: RavelryYarn[] = yarns.map((yarn) => ({
    id: yarn.id,
    name: [yarn.yarn_company_name, yarn.name].filter(Boolean).join(' '),
  }));
  return Response.json(
    { yarns: results },
    { headers: { 'Cache-Control': 'public, max-age=86400' } },
  );
}

// Netlify reads this statically at deploy time, so the path has to be a
// literal rather than an imported constant.
export const config = { path: '/api/ravelry/yarns' };
