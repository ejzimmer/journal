// A project's PDF is kept in the browser's own storage on each device (the
// origin private file system), so it never leaves that device.
const DIRECTORY_NAME = 'pdf-patterns';

async function openPatternDirectory() {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(DIRECTORY_NAME, { create: true });
}

export async function savePatternFile(projectId: string, file: File) {
  const directory = await openPatternDirectory();
  const handle = await directory.getFileHandle(projectId, { create: true });
  const writable = await handle.createWritable();
  await writable.write(file);
  await writable.close();
}

export async function readPatternFile(projectId: string) {
  try {
    const directory = await openPatternDirectory();
    const handle = await directory.getFileHandle(projectId);
    return await handle.getFile();
  } catch {
    return null;
  }
}
