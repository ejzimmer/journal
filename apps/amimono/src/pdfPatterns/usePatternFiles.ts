import { useEffect, useState } from 'react';
import {
  deletePatternFile,
  getPatternFileNames,
  savePatternFile,
} from './patternFileStorage';

export function usePatternFiles() {
  const [fileNames, setFileNames] = useState<string[]>();

  const refreshFileNames = () => getPatternFileNames().then(setFileNames);

  useEffect(() => {
    refreshFileNames();
  }, []);

  return {
    fileNames,
    addFile: (file: File) => savePatternFile(file).then(refreshFileNames),
    deleteFile: (name: string) =>
      deletePatternFile(name).then(refreshFileNames),
  };
}
