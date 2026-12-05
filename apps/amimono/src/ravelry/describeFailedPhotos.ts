export function describeFailedPhotos(failedPhotoCount: number) {
  const photos =
    failedPhotoCount === 1 ? '1 photo' : `${failedPhotoCount} photos`;
  return `Your project is on Ravelry, but ${photos} didn't upload. You can add them on Ravelry.`;
}
