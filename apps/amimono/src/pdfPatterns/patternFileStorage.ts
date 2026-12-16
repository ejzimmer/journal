// PDFs are kept in the browser's own storage on this device (the origin
// private file system), so they never leave it.
const DIRECTORY_NAME = 'pdf-patterns';

async function openPatternDirectory() {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(DIRECTORY_NAME, { create: true });
}

export async function getPatternFileNames() {
  const directory = await openPatternDirectory();
  const names: string[] = [];
  for await (const name of directory.keys()) names.push(name);
  return names.sort((first, second) => first.localeCompare(second));
}

export async function savePatternFile(file: File) {
  const directory = await openPatternDirectory();
  const handle = await directory.getFileHandle(file.name, { create: true });
  const writable = await handle.createWritable();
  await writable.write(file);
  await writable.close();
}

export async function readPatternFile(name: string) {
  const directory = await openPatternDirectory();
  const handle = await directory.getFileHandle(name);
  return handle.getFile();
}

export async function deletePatternFile(name: string) {
  const directory = await openPatternDirectory();
  await directory.removeEntry(name);
}
