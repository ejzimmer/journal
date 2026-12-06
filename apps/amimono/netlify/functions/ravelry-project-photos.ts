import { findRavelryUsername } from '../findRavelryUsername';
import { isAmimonoOwner } from '../isAmimonoOwner';
import { callRavelry } from '../ravelryApi';

type UploadTokenResponse = { upload_token: string };
type UploadedImages = Record<string, { image_id: number }>;
type UploadImageResponse = { uploads: UploadedImages | UploadedImages[] };

async function uploadImage(photo: Blob) {
  const { upload_token } = await callRavelry<UploadTokenResponse>(
    '/upload/request_token.json',
    { method: 'POST' },
  );

  const form = new FormData();
  form.set('upload_token', upload_token);
  form.set('file0', photo, 'photo.jpg');

  const { uploads } = await callRavelry<UploadImageResponse>(
    '/upload/image.json',
    { method: 'POST', body: form },
  );
  // Ravelry's docs describe uploads as an object keyed by file parameter, but
  // their example response wraps each file in an array.
  const [images] = [uploads].flat();
  return images.file0.image_id;
}

export default async function addRavelryProjectPhoto(
  request: Request,
): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (!(await isAmimonoOwner(request))) {
    return new Response(null, { status: 401 });
  }

  const projectId = Number(new URL(request.url).searchParams.get('projectId'));
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return new Response(null, { status: 400 });
  }

  try {
    const [username, imageId] = await Promise.all([
      findRavelryUsername(),
      uploadImage(await request.blob()),
    ]);
    await callRavelry(`/projects/${username}/${projectId}/create_photo.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_id: imageId }),
    });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: String(error) }, { status: 502 });
  }
}

// Netlify reads this statically at deploy time, so the path has to be a
// literal rather than an imported constant.
export const config = { path: '/api/ravelry/project-photos' };
