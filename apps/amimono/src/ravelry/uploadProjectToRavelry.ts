import { getAuth } from 'firebase/auth';

import { resizePhoto } from './resizePhoto';
import {
  RAVELRY_PROJECT_PHOTOS_PATH,
  RAVELRY_PROJECTS_PATH,
  RavelryProjectUpload,
  UploadedRavelryProject,
} from './types';

async function createAuthHeader() {
  const idToken = await getAuth().currentUser?.getIdToken();
  return { Authorization: `Bearer ${idToken}` };
}

async function createRavelryProject(
  upload: RavelryProjectUpload,
): Promise<UploadedRavelryProject> {
  const response = await fetch(RAVELRY_PROJECTS_PATH, {
    method: 'POST',
    headers: {
      ...(await createAuthHeader()),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(upload),
  });
  if (!response.ok) {
    throw new Error(
      `Creating the Ravelry project failed with ${response.status}`,
    );
  }
  return response.json();
}

async function addRavelryProjectPhoto(projectId: number, photo: File) {
  const response = await fetch(
    `${RAVELRY_PROJECT_PHOTOS_PATH}?${new URLSearchParams({ projectId: String(projectId) })}`,
    {
      method: 'POST',
      headers: {
        ...(await createAuthHeader()),
        'Content-Type': 'image/jpeg',
      },
      body: await resizePhoto(photo),
    },
  );
  if (!response.ok) {
    throw new Error(`Adding a Ravelry photo failed with ${response.status}`);
  }
}

export async function uploadProjectToRavelry(
  upload: RavelryProjectUpload,
  photos: File[],
) {
  const project = await createRavelryProject(upload);

  // One at a time, so the photos keep the order they were picked in and the
  // first one becomes the project's main photo.
  let failedPhotoCount = 0;
  for (const photo of photos) {
    try {
      await addRavelryProjectPhoto(project.id, photo);
    } catch {
      failedPhotoCount++;
    }
  }

  return { project, failedPhotoCount };
}
