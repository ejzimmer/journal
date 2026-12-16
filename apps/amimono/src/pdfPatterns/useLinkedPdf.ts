import { useEffect, useState } from 'react';
import { readPatternFile, savePatternFile } from './patternFileStorage';

export type LinkedPdf = ReturnType<typeof useLinkedPdf>;

// undefined while this device's storage is being read, null when this device
// has no copy of the project's PDF.
export function useLinkedPdf(projectId: string) {
  const [file, setFile] = useState<File | null>();

  useEffect(() => {
    readPatternFile(projectId).then(setFile);
  }, [projectId]);

  const linkFile = async (newFile: File) => {
    await savePatternFile(projectId, newFile);
    setFile(newFile);
  };

  return { file, linkFile };
}
