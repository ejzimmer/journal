import { RavelryYarnDetails } from '../../src/ravelry/types';
import { callRavelry, createRavelryErrorResponse } from '../ravelryApi';

type RavelryYarnResponse = {
  yarn: { permalink: string };
  colorways?: {
    id: number;
    name: string;
    code?: string | null;
    photo_url?: string | null;
  }[];
};

export default async function getRavelryYarnDetails(
  request: Request,
): Promise<Response> {
  const yarnId = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(yarnId) || yarnId <= 0) {
    return new Response(null, { status: 400 });
  }

  let ravelryYarn: RavelryYarnResponse;
  try {
    ravelryYarn = await callRavelry<RavelryYarnResponse>(
      `/yarns/${yarnId}.json?include=colorways`,
      { access: 'read-only' },
    );
  } catch (error) {
    return createRavelryErrorResponse(error);
  }

  const { yarn, colorways = [] } = ravelryYarn;
  const yarnDetails: RavelryYarnDetails = {
    permalink: yarn.permalink,
    colourways: colorways.map((colorway) => ({
      id: colorway.id,
      name: colorway.name,
      ...(colorway.code && { code: colorway.code }),
      ...(colorway.photo_url && { photoUrl: colorway.photo_url }),
    })),
  };
  return Response.json(yarnDetails, {
    headers: { 'Cache-Control': 'public, max-age=86400' },
  });
}

// Netlify reads this statically at deploy time, so the path has to be a
// literal rather than an imported constant.
export const config = { path: '/api/ravelry/yarn' };
