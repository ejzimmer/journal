import { decode } from 'html-entities';
import { RavelryYarnDetails } from '../../src/ravelry/types';
import { createRavelryAuthHeader } from '../ravelryCredentials';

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

  const ravelryResponse = await fetch(
    `https://api.ravelry.com/yarns/${yarnId}.json?include=colorways`,
    { headers: createRavelryAuthHeader() },
  );
  if (!ravelryResponse.ok) {
    return new Response(null, { status: 502 });
  }

  const { yarn, colorways = [] } =
    (await ravelryResponse.json()) as RavelryYarnResponse;
  const yarnDetails: RavelryYarnDetails = {
    permalink: yarn.permalink,
    colourways: colorways.map((colorway) => ({
      id: colorway.id,
      name: decode(colorway.name),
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
