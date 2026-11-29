import { RavelryPattern } from '../../src/ravelry/types';
import { searchRavelryPatterns } from '../searchRavelryPatterns';

export default async function getRavelryPatterns(
  request: Request,
): Promise<Response> {
  const query = new URL(request.url).searchParams.get('query')?.trim();
  if (!query) return Response.json({ patterns: [] });

  let patterns: RavelryPattern[];
  try {
    patterns = await searchRavelryPatterns(query);
  } catch {
    return new Response(null, { status: 502 });
  }

  return Response.json(
    { patterns },
    { headers: { 'Cache-Control': 'public, max-age=86400' } },
  );
}

// Netlify reads this statically at deploy time, so the path has to be a
// literal rather than an imported constant.
export const config = { path: '/api/ravelry/patterns' };
