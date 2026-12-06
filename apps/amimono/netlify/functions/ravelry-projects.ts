import { createRavelryProjectData } from '../../src/ravelry/createRavelryProjectData';
import {
  RavelryProjectUpload,
  UploadedRavelryProject,
} from '../../src/ravelry/types';
import { findRavelryLookups } from '../findRavelryLookups';
import { findRavelryUsername } from '../findRavelryUsername';
import { isAmimonoOwner } from '../isAmimonoOwner';
import { callRavelry } from '../ravelryApi';

type CreateProjectResponse = { project: { id: number; permalink: string } };

export default async function createRavelryProject(
  request: Request,
): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (!(await isAmimonoOwner(request))) {
    return new Response(null, { status: 401 });
  }

  const upload = (await request.json()) as RavelryProjectUpload;

  try {
    const [username, lookups] = await Promise.all([
      findRavelryUsername(),
      findRavelryLookups(upload),
    ]);
    const { project } = await callRavelry<CreateProjectResponse>(
      `/projects/${username}/create.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createRavelryProjectData(upload, lookups)),
      },
    );

    const uploadedProject: UploadedRavelryProject = {
      id: project.id,
      url: `https://www.ravelry.com/projects/${username}/${project.permalink}`,
    };
    return Response.json(uploadedProject);
  } catch (error) {
    console.error(error);
    return Response.json({ error: String(error) }, { status: 502 });
  }
}

// Netlify reads this statically at deploy time, so the path has to be a
// literal rather than an imported constant.
export const config = { path: '/api/ravelry/projects' };
