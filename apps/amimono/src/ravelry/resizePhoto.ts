// Ravelry keeps at most a 1600 × 1600 copy, and shrinking phone photos to that
// keeps each one well under Netlify's 6 MB request limit.
const MAX_PHOTO_SIZE = 1600;

export async function resizePhoto(photo: File): Promise<Blob> {
  const image = await createImageBitmap(photo);
  const scale = Math.min(
    1,
    MAX_PHOTO_SIZE / Math.max(image.width, image.height),
  );
  const canvas = new OffscreenCanvas(
    Math.round(image.width * scale),
    Math.round(image.height * scale),
  );
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
}
