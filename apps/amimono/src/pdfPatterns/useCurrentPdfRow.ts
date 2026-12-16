import { useStorageContext } from 'shared/FirebaseContext';
import { PROJECTS_KEY } from '../projects/types';
import { StepPosition } from './stepPosition';

export function useCurrentPdfRow(projectId: string) {
  const { useValue, setValue } = useStorageContext();
  const path = `${PROJECTS_KEY}/${projectId}/currentPdfRow`;
  const { value: currentRow } = useValue<StepPosition>(path);

  const saveCurrentRow = (position: StepPosition) => setValue(path, position);

  return [currentRow, saveCurrentRow] as const;
}
